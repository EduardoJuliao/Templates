namespace TreatySoftware.Templates.WebApi.Models.Auth;

public record TwoFactorVerifyRequest(string Username, string Code);
