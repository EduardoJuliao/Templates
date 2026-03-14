using System.Security.Claims;

namespace TreatySoftware.Templates.WebApi.Services;

public interface ITokenService
{
    string GenerateAccessToken(IEnumerable<Claim> claims);
    string GenerateRefreshToken();
    ClaimsPrincipal? GetPrincipalFromExpiredToken(string token);
    void StoreRefreshToken(string username, string refreshToken);
    bool ValidateRefreshToken(string username, string refreshToken);
    void RevokeRefreshToken(string username);
    DateTime GetAccessTokenExpiresAt();
}
