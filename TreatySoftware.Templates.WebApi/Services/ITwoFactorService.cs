namespace TreatySoftware.Templates.WebApi.Services;

/// <summary>
/// Standalone 2FA service for projects that use only the WebApi template.
/// If you are using the <b>TreatySoftware.Templates.Domain</b> template alongside this one,
/// remove this file and inject the Domain's <c>ITwoFactorService</c> instead.
/// </summary>
public interface ITwoFactorService
{
    Task<(string Secret, string OtpUri)> GenerateSetupAsync(string username, string issuer, CancellationToken cancellationToken = default);
    Task<bool> EnableAsync(string username, string code, CancellationToken cancellationToken = default);
    Task<bool> ValidateCodeAsync(string username, string code, CancellationToken cancellationToken = default);
    Task DisableAsync(string username, CancellationToken cancellationToken = default);
    Task<bool> IsEnabledAsync(string username, CancellationToken cancellationToken = default);
}
