namespace TreatySoftware.Templates.Domain.Interfaces.Services;

public interface ITwoFactorService
{
    /// <summary>
    /// Generates a new TOTP secret and returns the secret and an <c>otpauth://</c> URI for QR-code display.
    /// The secret is stored as <i>pending</i> — call <see cref="EnableAsync"/> to activate it.
    /// </summary>
    Task<(string Secret, string OtpUri)> GenerateSetupAsync(string username, string issuer, CancellationToken cancellationToken = default);

    /// <summary>
    /// Confirms 2FA setup: validates the pending secret against the provided TOTP code and, if valid,
    /// persists the secret as active.
    /// Returns <c>false</c> if there is no pending setup or the code is invalid.
    /// </summary>
    Task<bool> EnableAsync(string username, string code, CancellationToken cancellationToken = default);

    /// <summary>
    /// Validates a TOTP code against the active secret for the user.
    /// Returns <c>false</c> if 2FA is not enabled or the code is wrong.
    /// </summary>
    Task<bool> ValidateCodeAsync(string username, string code, CancellationToken cancellationToken = default);

    /// <summary>
    /// Removes the active TOTP secret, effectively disabling 2FA for the user.
    /// </summary>
    Task DisableAsync(string username, CancellationToken cancellationToken = default);

    /// <summary>Returns <c>true</c> if the user has 2FA enabled.</summary>
    Task<bool> IsEnabledAsync(string username, CancellationToken cancellationToken = default);
}
