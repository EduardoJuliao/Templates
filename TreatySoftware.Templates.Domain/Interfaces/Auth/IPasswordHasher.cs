namespace TreatySoftware.Templates.Domain.Interfaces.Auth;

public interface IPasswordHasher
{
    /// <summary>
    /// Hashes a plain-text password. A unique salt is generated automatically
    /// and embedded in the returned hash string — no separate salt storage required.
    /// </summary>
    string Hash(string password);

    /// <summary>
    /// Verifies a plain-text password against a stored BCrypt hash.
    /// The salt is extracted automatically from the hash string.
    /// </summary>
    bool Verify(string password, string hash);
}
