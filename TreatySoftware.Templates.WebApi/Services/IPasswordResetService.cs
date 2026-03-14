namespace TreatySoftware.Templates.WebApi.Services;

public interface IPasswordResetService
{
    /// <summary>
    /// Generates a reset token, stores it, and sends the reset link to the user's email.
    /// Always completes without error to avoid leaking account existence.
    /// </summary>
    Task InitiateAsync(string email, CancellationToken cancellationToken = default);

    /// <summary>
    /// Validates the token and, if valid, applies the new password.
    /// Returns <c>false</c> if the token is invalid or expired.
    /// </summary>
    Task<bool> CompleteAsync(string token, string newPassword, CancellationToken cancellationToken = default);
}
