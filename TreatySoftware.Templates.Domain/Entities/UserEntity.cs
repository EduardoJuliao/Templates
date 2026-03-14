namespace TreatySoftware.Templates.Domain.Entities;

public class UserEntity
{
    public int Id { get; set; }
    public Guid ItemGuid { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;

    /// <summary>
    /// BCrypt hash string (60 chars). Includes the embedded random salt — never store plain-text passwords.
    /// Format: $2a$[work-factor]$[22-char-salt][31-char-hash]
    /// </summary>
    public string PasswordHash { get; set; } = string.Empty;

    public int? ItemCreatedBy { get; set; }
    public DateTime? ItemCreatedWhen { get; set; }
    public int? ItemModifiedBy { get; set; }
    public DateTime? ItemModifiedWhen { get; set; }

    public UserEntity()
    {
        ItemGuid = Guid.NewGuid();
    }
}
