using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Caching.Memory;

namespace TreatySoftware.Templates.WebApi.Services;

/// <summary>
/// Standalone TOTP two-factor authentication service for projects that use only the WebApi template.
/// <para>
/// <b>⚠️ Demo stub — see <c>Services/README.md</c> for guidance before using in production.</b>
/// </para>
/// <para>
/// If you are using the <b>TreatySoftware.Templates.Domain</b> template alongside this one,
/// remove this file and inject the Domain's <c>ITwoFactorService</c> instead —
/// it uses <c>ICacheService</c> for storage and follows the same interface contract.
/// </para>
/// <para>
/// <b>Production</b>: replace <see cref="IMemoryCache"/> with a distributed cache or database column,
/// and replace the format-only TOTP validation with
/// <a href="https://github.com/kspearrin/Otp.NET">Otp.NET</a> (<c>dotnet add package Otp.NET</c>).
/// </para>
/// </summary>
public class TwoFactorService : ITwoFactorService
{
    private readonly IMemoryCache _cache;
    private readonly ILogger<TwoFactorService> _logger;

    public TwoFactorService(IMemoryCache cache, ILogger<TwoFactorService> logger)
    {
        _cache = cache;
        _logger = logger;
    }

    public Task<(string Secret, string OtpUri)> GenerateSetupAsync(
        string username, string issuer, CancellationToken cancellationToken = default)
    {
        var secret = ToBase32(RandomNumberGenerator.GetBytes(20));
        var otpUri = $"otpauth://totp/{Uri.EscapeDataString(issuer)}:{Uri.EscapeDataString(username)}" +
                     $"?secret={secret}&issuer={Uri.EscapeDataString(issuer)}&algorithm=SHA1&digits=6&period=30";

        _cache.Set(PendingKey(username), secret, TimeSpan.FromMinutes(10));
        return Task.FromResult((secret, otpUri));
    }

    public Task<bool> EnableAsync(string username, string code, CancellationToken cancellationToken = default)
    {
        if (!_cache.TryGetValue(PendingKey(username), out string? pending) || string.IsNullOrEmpty(pending))
            return Task.FromResult(false);

        if (!IsValidFormat(code)) return Task.FromResult(false);

        // TODO: Persist to your database. TODO: validate code via Otp.NET before persisting.
        _cache.Set(ActiveKey(username), pending);
        _cache.Remove(PendingKey(username));
        _logger.LogInformation("2FA enabled for {Username}", username);
        return Task.FromResult(true);
    }

    public Task<bool> ValidateCodeAsync(string username, string code, CancellationToken cancellationToken = default)
    {
        // ⚠️ Format-only validation. Replace with Otp.NET for production.
        return Task.FromResult(_cache.TryGetValue(ActiveKey(username), out string? _) && IsValidFormat(code));
    }

    public Task DisableAsync(string username, CancellationToken cancellationToken = default)
    {
        // TODO: Remove from your database.
        _cache.Remove(ActiveKey(username));
        _logger.LogInformation("2FA disabled for {Username}", username);
        return Task.CompletedTask;
    }

    public Task<bool> IsEnabledAsync(string username, CancellationToken cancellationToken = default) =>
        Task.FromResult(_cache.TryGetValue(ActiveKey(username), out string? _));

    private static string PendingKey(string username) => $"2fa_pending:{username}";
    private static string ActiveKey(string username) => $"2fa_active:{username}";
    private static bool IsValidFormat(string code) => code.Length == 6 && code.All(char.IsDigit);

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
