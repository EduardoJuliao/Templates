using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.IdentityModel.Tokens;

namespace TreatySoftware.Templates.WebApi.Services;

public class TokenService : ITokenService
{
    private readonly IConfiguration _configuration;
    private readonly IMemoryCache _cache;
    private readonly ILogger<TokenService> _logger;

    private string Secret => _configuration["Jwt:Secret"]!;
    private string Issuer => _configuration["Jwt:Issuer"]!;
    private string Audience => _configuration["Jwt:Audience"]!;
    private int AccessTokenExpiryMinutes => _configuration.GetValue<int>("Jwt:AccessTokenExpiryMinutes", 60);
    private int RefreshTokenExpiryDays => _configuration.GetValue<int>("Jwt:RefreshTokenExpiryDays", 7);

    public TokenService(IConfiguration configuration, IMemoryCache cache, ILogger<TokenService> logger)
    {
        ArgumentException.ThrowIfNullOrEmpty(configuration["Jwt:Secret"], "Jwt:Secret");
        ArgumentException.ThrowIfNullOrEmpty(configuration["Jwt:Issuer"], "Jwt:Issuer");
        ArgumentException.ThrowIfNullOrEmpty(configuration["Jwt:Audience"], "Jwt:Audience");

        _configuration = configuration;
        _cache = cache;
        _logger = logger;
    }

    public string GenerateAccessToken(IEnumerable<Claim> claims)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(Secret));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: Issuer,
            audience: Audience,
            claims: claims,
            expires: GetAccessTokenExpiresAt(),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public string GenerateRefreshToken()
    {
        return Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
    }

    public ClaimsPrincipal? GetPrincipalFromExpiredToken(string token)
    {
        var parameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = Issuer,
            ValidateAudience = true,
            ValidAudience = Audience,
            ValidateLifetime = false, // intentionally allow expired tokens for refresh flow
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(Secret))
        };

        try
        {
            var principal = new JwtSecurityTokenHandler()
                .ValidateToken(token, parameters, out var securityToken);

            if (securityToken is not JwtSecurityToken jwt ||
                !jwt.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.OrdinalIgnoreCase))
                return null;

            return principal;
        }
        catch (Exception ex) when (ex is SecurityTokenException or ArgumentException)
        {
            _logger.LogDebug(ex, "Token validation failed during refresh flow.");
            return null;
        }
    }

    public void StoreRefreshToken(string username, string refreshToken)
    {
        _cache.Set(CacheKey(username), refreshToken, TimeSpan.FromDays(RefreshTokenExpiryDays));
    }

    public bool ValidateRefreshToken(string username, string refreshToken)
    {
        return _cache.TryGetValue(CacheKey(username), out string? stored) &&
               stored == refreshToken;
    }

    public void RevokeRefreshToken(string username)
    {
        _cache.Remove(CacheKey(username));
    }

    public DateTime GetAccessTokenExpiresAt() => DateTime.UtcNow.AddMinutes(AccessTokenExpiryMinutes);

    private static string CacheKey(string username) => $"refresh_token:{username}";
}
