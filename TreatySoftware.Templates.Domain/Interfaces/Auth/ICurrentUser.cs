namespace TreatySoftware.Templates.Domain.Interfaces.Auth;

public interface ICurrentUser
{
    int? Id { get; }
    string? Email { get; }
    string? Name { get; }
    bool IsAuthenticated { get; }
    IReadOnlyCollection<string> Roles { get; }
    bool IsInRole(string role);
}
