namespace TreatySoftware.Templates.WebApi.Models.Auth;

public record TwoFactorSetupResponse(
    string Secret,
    string OtpUri,
    string Hint);
