using System.Security.Cryptography;
using Microsoft.Extensions.Logging;
using TreatySoftware.Templates.Domain.Common.Exceptions;
using TreatySoftware.Templates.Domain.Dtos.Inputs.Auth;
using TreatySoftware.Templates.Domain.Dtos.Results.Auth;
using TreatySoftware.Templates.Domain.Entities;
using TreatySoftware.Templates.Domain.Factories;
using TreatySoftware.Templates.Domain.Interfaces.Auth;
using TreatySoftware.Templates.Domain.Interfaces.Repository;
using TreatySoftware.Templates.Domain.Interfaces.Services;

namespace TreatySoftware.Templates.Domain.Services;

public class UserService : IUserService
{
    private const string UserAlreadyExists = "Domain-Errors:User_AlreadyExists";
    private const string UserNotFound = "Domain-Errors:User_NotFound";

    private readonly ILogger<UserService> _logger;
    private readonly IBaseRepository<UserEntity> _repository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ICacheService _cacheService;
    private readonly ISMTPService _smtpService;

    public UserService(
        ILogger<UserService> logger,
        IBaseRepository<UserEntity> repository,
        IPasswordHasher passwordHasher,
        ICacheService cacheService,
        ISMTPService smtpService)
    {
        ArgumentNullException.ThrowIfNull(logger);
        ArgumentNullException.ThrowIfNull(repository);
        ArgumentNullException.ThrowIfNull(passwordHasher);
        ArgumentNullException.ThrowIfNull(cacheService);
        ArgumentNullException.ThrowIfNull(smtpService);

        _logger = logger;
        _repository = repository;
        _passwordHasher = passwordHasher;
        _cacheService = cacheService;
        _smtpService = smtpService;
    }

    public async Task<UserResult?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        _logger.LogInformation("Retrieving user with Id {UserId}", id);

        var entity = await _repository.GetAsync(u => u.Id == id, cancellationToken);

        return entity is null ? null : MapToResult(entity);
    }

    public async Task<int> RegisterAsync(RegisterUserInput input, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(input);

        _logger.LogInformation("Registering new user with Username {Username}", input.Username);

        var usernameExists = await _repository.ExistsAsync(
            u => u.Username == input.Username,
            cancellationToken);

        if (usernameExists)
            throw new DomainException(UserAlreadyExists, $"Username '{input.Username}' is already taken.");

        var emailExists = await _repository.ExistsAsync(
            u => u.Email == input.Email,
            cancellationToken);

        if (emailExists)
            throw new DomainException(UserAlreadyExists, $"Email '{input.Email}' is already registered.");

        var entity = new UserEntity
        {
            Username = input.Username,
            Email = input.Email,
            PasswordHash = _passwordHasher.Hash(input.Password),
            ItemCreatedWhen = DateTime.UtcNow
        };

        var newId = await _repository.AddAsync(entity, cancellationToken);

        _logger.LogInformation("User registered with Id {UserId}", newId);

        return newId;
    }

    public async Task<UserResult?> VerifyCredentialsAsync(LoginInput input, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(input);

        _logger.LogInformation("Verifying credentials for Username {Username}", input.Username);

        var entity = await _repository.GetAsync(
            u => u.Username == input.Username,
            cancellationToken);

        if (entity is null)
        {
            _logger.LogWarning("Login attempt for unknown username {Username}", input.Username);
            return null;
        }

        var isValid = _passwordHasher.Verify(input.Password, entity.PasswordHash);

        if (!isValid)
        {
            _logger.LogWarning("Invalid password attempt for Username {Username}", input.Username);
            return null;
        }

        return MapToResult(entity);
    }

    /// <inheritdoc/>
    public async Task ForgotPasswordAsync(string email, string resetLinkBaseUrl, CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(email);

        // TODO: Look up the user by email in your repository.
        //       Only issue a token if a matching account exists.
        //       Always return without error to avoid leaking whether an account exists.
        var user = await _repository.GetAsync(u => u.Email == email, cancellationToken);
        if (user is null)
        {
            _logger.LogInformation("Password-reset requested for unknown email {Email} — silently ignoring", email);
            return;
        }

        var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLower();
        await _cacheService.SetAsync(ResetTokenKey(token), user.Username, TimeSpan.FromMinutes(15), cancellationToken);

        var resetUrl = $"{resetLinkBaseUrl.TrimEnd('/')}/reset-password?token={token}";

        // TODO: Customise the sender address, subject and HTML body to match your brand.
        var message = new EmailFactory()
            .From("noreply@yourapp.com")
            .To(email)
            .Subject("Reset your password")
            .Body($"<p>Click <a href='{resetUrl}'>here</a> to reset your password. This link expires in 15 minutes.</p>")
            .Build();

        await _smtpService.SendAsync(message, cancellationToken);
        _logger.LogInformation("Password-reset email sent to {Email}", email);
    }

    /// <inheritdoc/>
    public async Task<bool> ResetPasswordAsync(string token, string newPassword, CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(token);
        ArgumentException.ThrowIfNullOrWhiteSpace(newPassword);

        var username = await _cacheService.GetAsync<string>(ResetTokenKey(token), cancellationToken);
        if (string.IsNullOrEmpty(username))
        {
            _logger.LogWarning("Password-reset attempted with invalid or expired token");
            return false;
        }

        var user = await _repository.GetAsync(u => u.Username == username, cancellationToken);
        if (user is null) return false;

        // TODO: Update the password hash in your repository.
        user.PasswordHash = _passwordHasher.Hash(newPassword);
        await _repository.UpdateAsync(user, cancellationToken);

        await _cacheService.RemoveAsync(ResetTokenKey(token), cancellationToken);
        _logger.LogInformation("Password reset successfully for {Username}", username);
        return true;
    }

    private static UserResult MapToResult(UserEntity entity) => new()
    {
        Id = entity.Id,
        ItemGuid = entity.ItemGuid,
        Username = entity.Username,
        Email = entity.Email,
        ItemCreatedWhen = entity.ItemCreatedWhen
    };

    private static string ResetTokenKey(string token) => $"pwd_reset:{token}";
}
