using TreatySoftware.Templates.Domain.Dtos.Inputs.Auth;
using TreatySoftware.Templates.Domain.Dtos.Results.Auth;

namespace TreatySoftware.Templates.Domain.Interfaces.Services;

public interface IUserService
{
    Task<UserResult?> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    Task<int> RegisterAsync(RegisterUserInput input, CancellationToken cancellationToken = default);

    /// <summary>
    /// Verifies username/password credentials.
    /// Returns the matching user if valid, or null if credentials are incorrect.
    /// The caller (WebApi) is responsible for mapping null to a 401 response.
    /// </summary>
    Task<UserResult?> VerifyCredentialsAsync(LoginInput input, CancellationToken cancellationToken = default);

    /// <summary>
    /// Generates a password-reset token, stores it via <see cref="ICacheService"/>,
    /// and sends a reset link to the user's email via <see cref="ISMTPService"/>.
    /// Always completes without error even if no account matches the email (security best practice).
    /// </summary>
    Task ForgotPasswordAsync(string email, string resetLinkBaseUrl, CancellationToken cancellationToken = default);

    /// <summary>
    /// Validates a reset token (previously issued by <see cref="ForgotPasswordAsync"/>),
    /// applies the new password hash, and invalidates the token.
    /// Returns <c>true</c> on success, <c>false</c> if the token is invalid or expired.
    /// </summary>
    Task<bool> ResetPasswordAsync(string token, string newPassword, CancellationToken cancellationToken = default);
}
