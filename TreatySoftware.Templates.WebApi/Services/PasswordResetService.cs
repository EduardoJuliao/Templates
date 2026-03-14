using System.Security.Cryptography;
using Microsoft.Extensions.Caching.Memory;

namespace TreatySoftware.Templates.WebApi.Services;

/// <summary>
/// Standalone password-reset service for projects that use only the WebApi template.
/// <para>
/// <b>⚠️ Demo stub — see <c>Services/README.md</c> for guidance before using in production.</b>
/// </para>
/// <para>
/// If you are using the <b>TreatySoftware.Templates.Domain</b> template alongside this one,
/// remove this file and inject <c>IUserService</c> into <see cref="Controllers.AuthController"/> instead —
/// <c>IUserService</c> already provides <c>ForgotPasswordAsync</c> / <c>ResetPasswordAsync</c>
/// and uses <c>ICacheService</c> + <c>ISMTPService</c> + <c>IEmailFactory</c> from the Domain layer.
/// </para>
/// </summary>
public class PasswordResetService : IPasswordResetService
{
    private readonly IMemoryCache _cache;
    private readonly IConfiguration _configuration;
    private readonly ILogger<PasswordResetService> _logger;

    public PasswordResetService(
        IMemoryCache cache,
        IConfiguration configuration,
        ILogger<PasswordResetService> logger)
    {
        _cache = cache;
        _configuration = configuration;
        _logger = logger;
    }

    /// <inheritdoc/>
    public Task InitiateAsync(string email, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(email)) return Task.CompletedTask;

        // TODO: Look up the user by email in your user store; only continue if a match is found.
        var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLower();
        _cache.Set(TokenKey(token), "placeholder_username", TimeSpan.FromMinutes(15));

        var baseUrl = _configuration["FrontEnd:BaseUrl"] ?? string.Empty;
        var resetUrl = $"{baseUrl.TrimEnd('/')}/reset-password?token={token}";

        // TODO: Replace with a real email-sending implementation (SendGrid, MailKit, Azure Communication Services …).
        //       Build and send a MailMessage using the reset URL above.
        _logger.LogInformation("[PasswordResetService] Reset link for {Email}: {Url}", email, resetUrl);

        return Task.CompletedTask;
    }

    /// <inheritdoc/>
    public Task<bool> CompleteAsync(string token, string newPassword, CancellationToken cancellationToken = default)
    {
        if (!_cache.TryGetValue(TokenKey(token), out string? username) || string.IsNullOrEmpty(username))
            return Task.FromResult(false);

        // TODO: Hash the new password and update your user store.
        _cache.Remove(TokenKey(token));
        _logger.LogInformation("[PasswordResetService] Password reset for {Username}", username);

        return Task.FromResult(true);
    }

    private static string TokenKey(string token) => $"pwd_reset:{token}";
}
