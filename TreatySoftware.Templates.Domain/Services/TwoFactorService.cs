using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Logging;
using TreatySoftware.Templates.Domain.Interfaces.Services;

namespace TreatySoftware.Templates.Domain.Services;

/// <summary>
/// Stub TOTP two-factor authentication service backed by <see cref="ICacheService"/>.
/// <para>
/// <b>Replace</b> the cache-based secret storage with a dedicated column in your users table,
/// and replace the format-only TOTP validation with a proper library such as
/// <a href="https://github.com/kspearrin/Otp.NET">Otp.NET</a> (<c>dotnet add package Otp.NET</c>).
/// </para>
/// </summary>
public class TwoFactorService : ITwoFactorService
{
    private readonly ICacheService _cache;
    private readonly ILogger<TwoFactorService> _logger;

    public TwoFactorService(ICacheService cache, ILogger<TwoFactorService> logger)
    {
        _cache = cache;
        _logger = logger;
    }

    /// <inheritdoc/>
    public async Task<(string Secret, string OtpUri)> GenerateSetupAsync(
        string username, string issuer, CancellationToken cancellationToken = default)
    {
        // TODO: Use Otp.NET for a production-grade secret:
        //   var secret = Base32Encoding.ToString(KeyGeneration.GenerateRandomKey(20));
        var secret = ToBase32(RandomNumberGenerator.GetBytes(20));
        var otpUri = $"otpauth://totp/{Uri.EscapeDataString(issuer)}:{Uri.EscapeDataString(username)}" +
                     $"?secret={secret}&issuer={Uri.EscapeDataString(issuer)}&algorithm=SHA1&digits=6&period=30";

        // Store as pending until the user confirms with their first code.
        await _cache.SetAsync(PendingKey(username), secret, TimeSpan.FromMinutes(10), cancellationToken);

        return (secret, otpUri);
    }

    /// <inheritdoc/>
    public async Task<bool> EnableAsync(string username, string code, CancellationToken cancellationToken = default)
    {
        var pending = await _cache.GetAsync<string>(PendingKey(username), cancellationToken);
        if (string.IsNullOrEmpty(pending)) return false;

        // TODO: Validate code against the pending secret using Otp.NET before persisting.
        if (!IsValidFormat(code)) return false;

        // TODO: Persist the secret in your database (e.g., Users.TotpSecret column).
        await _cache.SetAsync(ActiveKey(username), pending, cancellationToken: cancellationToken);
        await _cache.RemoveAsync(PendingKey(username), cancellationToken);

        _logger.LogInformation("2FA enabled for {Username}", username);
        return true;
    }

    /// <inheritdoc/>
    public async Task<bool> ValidateCodeAsync(string username, string code, CancellationToken cancellationToken = default)
    {
        var secret = await _cache.GetAsync<string>(ActiveKey(username), cancellationToken);
        if (string.IsNullOrEmpty(secret)) return false;

        // TODO: Replace with real TOTP validation using Otp.NET:
        //   var totp = new OtpNet.Totp(Base32Encoding.ToBytes(secret));
        //   return totp.VerifyTotp(code, out _, new VerificationWindow(previous: 1, future: 1));
        //
        // ⚠️ This stub only validates the 6-digit format — it does NOT verify the TOTP value.
        return IsValidFormat(code);
    }

    /// <inheritdoc/>
    public async Task DisableAsync(string username, CancellationToken cancellationToken = default)
    {
        // TODO: Clear the secret from your database.
        await _cache.RemoveAsync(ActiveKey(username), cancellationToken);
        _logger.LogInformation("2FA disabled for {Username}", username);
    }

    /// <inheritdoc/>
    public async Task<bool> IsEnabledAsync(string username, CancellationToken cancellationToken = default)
    {
        // TODO: Check your database for a non-null TotpSecret on the user record.
        return await _cache.ExistsAsync(ActiveKey(username), cancellationToken);
    }

    // ---------------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------------

    private static string PendingKey(string username) => $"2fa_pending:{username}";
    private static string ActiveKey(string username) => $"2fa_active:{username}";
    private static bool IsValidFormat(string code) => code.Length == 6 && code.All(char.IsDigit);

    /// <summary>RFC 4648 Base32 encoding — required by authenticator apps.</summary>
    private static string ToBase32(byte[] data)
    {
        const string Alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
        var sb = new StringBuilder((data.Length * 8 + 4) / 5);
        int bits = 0, value = 0;
        foreach (var b in data)
        {
            value = (value << 8) | b;
            bits += 8;
            while (bits >= 5) { bits -= 5; sb.Append(Alphabet[(value >> bits) & 31]); }
        }
        if (bits > 0) sb.Append(Alphabet[(value << (5 - bits)) & 31]);
        return sb.ToString();
    }
}
