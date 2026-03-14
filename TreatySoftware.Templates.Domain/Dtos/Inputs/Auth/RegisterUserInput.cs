using System.ComponentModel.DataAnnotations;

namespace TreatySoftware.Templates.Domain.Dtos.Inputs.Auth;

public class RegisterUserInput
{
    [Required]
    public string Username { get; set; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(8)]
    public string Password { get; set; } = string.Empty;
}
