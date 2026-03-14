namespace TreatySoftware.Templates.WebApi.Models.Auth;

public record ResetPasswordRequest(string Token, string NewPassword);
