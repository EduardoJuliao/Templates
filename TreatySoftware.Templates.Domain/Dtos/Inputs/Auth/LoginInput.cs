using System.ComponentModel.DataAnnotations;

namespace TreatySoftware.Templates.Domain.Dtos.Inputs.Auth;

public class LoginInput
{
    [Required]
    public string Username { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;
}
