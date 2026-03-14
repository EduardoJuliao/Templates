using TreatySoftware.Templates.Domain.Interfaces.Auth;

namespace TreatySoftware.Templates.Domain.Services;

/// <summary>
/// BCrypt implementation of <see cref="IPasswordHasher"/>.
///
/// How salts work: BCrypt generates a unique random salt for every call to Hash().
/// The salt is embedded directly in the 60-char hash string — no separate storage needed.
/// When Verify() is called, the salt is automatically extracted from the stored hash.
///
/// Hash string anatomy: $2a$[work]$[22-char-salt][31-char-hash]
///   $2a$  — BCrypt algorithm version
///   11    — work factor (2^11 = 2,048 iterations, ~100ms on modern hardware)
///   salt  — unique per hash; extracted automatically by Verify()
///
/// Adjust WorkFactor upward (e.g. 12–13) for higher-security requirements.
/// Each increment doubles the computation time.
/// </summary>
public class PasswordHasherService : IPasswordHasher
{
    private const int WorkFactor = 11;

    public string Hash(string password)
        => BCrypt.Net.BCrypt.HashPassword(password, WorkFactor);

    public bool Verify(string password, string hash)
        => BCrypt.Net.BCrypt.Verify(password, hash);
}
