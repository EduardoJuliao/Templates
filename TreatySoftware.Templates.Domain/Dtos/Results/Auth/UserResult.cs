namespace TreatySoftware.Templates.Domain.Dtos.Results.Auth;

public class UserResult
{
    public int Id { get; set; }
    public Guid ItemGuid { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public DateTime? ItemCreatedWhen { get; set; }
}
