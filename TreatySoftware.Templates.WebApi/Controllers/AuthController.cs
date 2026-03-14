using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Caching.Memory;
using TreatySoftware.Templates.WebApi.Models.Auth;
using TreatySoftware.Templates.WebApi.Services;

namespace TreatySoftware.Templates.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ITokenService _tokenService;
    private readonly IPasswordResetService _passwordResetService;
    private readonly ITwoFactorService _twoFactorService;
    private readonly IMemoryCache _cache;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthController> _logger;

    public AuthController(
        ITokenService tokenService,
        IPasswordResetService passwordResetService,
        ITwoFactorService twoFactorService,
        IMemoryCache cache,
        IConfiguration configuration,
        ILogger<AuthController> logger)
    {
        _tokenService = tokenService;
        _passwordResetService = passwordResetService;
        _twoFactorService = twoFactorService;
        _cache = cache;
        _configuration = configuration;
        _logger = logger;
    }

    /// <summary>Authenticate and receive a JWT access token and refresh token.</summary>
    [HttpPost("login")]
    [ProducesResponseType<TokenResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public IActionResult Login([FromBody] LoginRequest request)
    {
        // TODO: Replace with real user validation against your user store
        if (!IsValidUser(request.Username, request.Password))
        {
            _logger.LogWarning("Failed login attempt for user {Username}", request.Username);
            return Unauthorized();
        }

        var (accessToken, refreshToken, expiresAt) = GenerateTokenPair(request.Username);

        _logger.LogInformation("User {Username} logged in successfully", request.Username);

        return Ok(new TokenResponse(accessToken, refreshToken, expiresAt));
    }

    /// <summary>Exchange a valid refresh token for a new access token and rotated refresh token.</summary>
    [HttpPost("refresh")]
    [ProducesResponseType<TokenResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public IActionResult Refresh([FromBody] RefreshRequest request)
    {
        var principal = _tokenService.GetPrincipalFromExpiredToken(request.AccessToken);
        if (principal is null)
            return Unauthorized();

        var username = principal.Identity?.Name;
        if (string.IsNullOrEmpty(username) || !_tokenService.ValidateRefreshToken(username, request.RefreshToken))
            return Unauthorized();

        var (accessToken, refreshToken, expiresAt) = GenerateTokenPair(username, principal.Claims);

        return Ok(new TokenResponse(accessToken, refreshToken, expiresAt));
    }

    /// <summary>Revoke the current session by invalidating the refresh token.</summary>
    [HttpPost("logout")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public IActionResult Logout()
    {
        var username = User.Identity?.Name;
        if (!string.IsNullOrEmpty(username))
        {
            _tokenService.RevokeRefreshToken(username);
            _logger.LogInformation("User {Username} logged out", username);
        }

        return NoContent();
    }

    /// <summary>Returns the claims decoded from the current access token.</summary>
    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType<IEnumerable<object>>(StatusCodes.Status200OK)]
    public IActionResult Me()
    {
        var claims = User.Claims.Select(c => new { type = c.Type, value = c.Value });
        return Ok(claims);
    }

    // ---------------------------------------------------------------------------
    // Forgot / reset password
    // ---------------------------------------------------------------------------

    /// <summary>
    /// Requests a password-reset link for the given email address.
    /// Always returns 200 OK to avoid leaking which accounts exist.
    /// </summary>
    [HttpPost("forgot-password")]
    [ProducesResponseType<MessageResponse>(StatusCodes.Status200OK)]
    public async Task<IActionResult> ForgotPassword(
        [FromBody] ForgotPasswordRequest request,
        CancellationToken cancellationToken = default)
    {
        await _passwordResetService.InitiateAsync(request.Email, cancellationToken);
        return Ok(new MessageResponse("If the account exists, a reset link has been sent."));
    }

    /// <summary>
    /// Resets the user's password using a valid reset token.
    /// </summary>
    [HttpPost("reset-password")]
    [ProducesResponseType<MessageResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ResetPassword(
        [FromBody] ResetPasswordRequest request,
        CancellationToken cancellationToken = default)
    {
        var success = await _passwordResetService.CompleteAsync(request.Token, request.NewPassword, cancellationToken);
        if (!success) return BadRequest(new MessageResponse("Invalid or expired reset token."));

        return Ok(new MessageResponse("Password updated successfully."));
    }

    // ---------------------------------------------------------------------------
    // Two-factor authentication (TOTP / RFC 6238)
    // ---------------------------------------------------------------------------

    /// <summary>
    /// Returns a TOTP secret and otpauth:// URI so the client can display a QR code.
    /// The secret is NOT yet active — call <c>POST /2fa/enable</c> to confirm.
    /// </summary>
    [HttpGet("2fa/setup")]
    [Authorize]
    [ProducesResponseType<TwoFactorSetupResponse>(StatusCodes.Status200OK)]
    public async Task<IActionResult> TwoFactorSetup(CancellationToken cancellationToken = default)
    {
        var username = User.Identity?.Name ?? string.Empty;
        var issuer = _configuration["Jwt:Issuer"] ?? "TreatySoftware";

        var (secret, otpUri) = await _twoFactorService.GenerateSetupAsync(username, issuer, cancellationToken);

        return Ok(new TwoFactorSetupResponse(
            Secret: secret,
            OtpUri: otpUri,
            Hint: "Scan the QR code in your authenticator app, then call POST /api/auth/2fa/enable with the generated code to activate 2FA."));
    }

    /// <summary>
    /// Confirms 2FA setup by validating the first TOTP code from the authenticator app.
    /// </summary>
    [HttpPost("2fa/enable")]
    [Authorize]
    [ProducesResponseType<MessageResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> TwoFactorEnable(
        [FromBody] TwoFactorRequest request,
        CancellationToken cancellationToken = default)
    {
        var username = User.Identity?.Name ?? string.Empty;
        var success = await _twoFactorService.EnableAsync(username, request.Code, cancellationToken);

        if (!success)
            return BadRequest(new MessageResponse("Invalid code or no pending 2FA setup. Call GET /api/auth/2fa/setup first."));

        _logger.LogInformation("2FA enabled for {Username}", username);
        return Ok(new MessageResponse("Two-factor authentication has been enabled."));
    }

    /// <summary>
    /// Disables 2FA for the authenticated user after verifying their current TOTP code.
    /// </summary>
    [HttpPost("2fa/disable")]
    [Authorize]
    [ProducesResponseType<MessageResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> TwoFactorDisable(
        [FromBody] TwoFactorRequest request,
        CancellationToken cancellationToken = default)
    {
        var username = User.Identity?.Name ?? string.Empty;

        if (!await _twoFactorService.ValidateCodeAsync(username, request.Code, cancellationToken))
            return BadRequest(new MessageResponse("Invalid TOTP code."));

        await _twoFactorService.DisableAsync(username, cancellationToken);
        return Ok(new MessageResponse("Two-factor authentication has been disabled."));
    }

    /// <summary>
    /// Verifies a TOTP code during the login challenge step (after primary credentials are validated).
    /// </summary>
    [HttpPost("2fa/verify")]
    [ProducesResponseType<TokenResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> TwoFactorVerify(
        [FromBody] TwoFactorVerifyRequest request,
        CancellationToken cancellationToken = default)
    {
        // TODO: Validate a pending-authentication session set after primary login succeeds.
        //       Store a short-lived "mfa_challenge:{username}" key during the login flow.
        if (!_cache.TryGetValue(PendingMfaKey(request.Username), out string? _))
            return Unauthorized();

        if (!await _twoFactorService.ValidateCodeAsync(request.Username, request.Code, cancellationToken))
            return Unauthorized();

        _cache.Remove(PendingMfaKey(request.Username));

        var (accessToken, refreshToken, expiresAt) = GenerateTokenPair(request.Username);
        _logger.LogInformation("2FA verified — tokens issued for {Username}", request.Username);

        return Ok(new TokenResponse(accessToken, refreshToken, expiresAt));
    }

    // ---------------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------------

    // DEV ONLY — remove and replace with real credential validation against your user store
    private static readonly Dictionary<string, string> DevUsers = new(StringComparer.OrdinalIgnoreCase)
    {
        ["admin"] = "Admin@1234",
        ["user"]  = "User@1234"
    };

    private static bool IsValidUser(string username, string password) =>
        DevUsers.TryGetValue(username, out var expected) && expected == password;

    private (string accessToken, string refreshToken, DateTime expiresAt) GenerateTokenPair(
        string username, IEnumerable<Claim>? existingClaims = null)
    {
        var claims = existingClaims ?? BuildClaims(username);
        var accessToken = _tokenService.GenerateAccessToken(claims);
        var refreshToken = _tokenService.GenerateRefreshToken();
        _tokenService.StoreRefreshToken(username, refreshToken);

        return (accessToken, refreshToken, _tokenService.GetAccessTokenExpiresAt());
    }

    private static IEnumerable<Claim> BuildClaims(string username) =>
    [
        new Claim(ClaimTypes.Name, username),
        new Claim(ClaimTypes.NameIdentifier, username),
        new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
        new Claim(JwtRegisteredClaimNames.Iat,
            DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString(),
            ClaimValueTypes.Integer64)
    ];

    private static string PendingMfaKey(string username) => $"mfa_challenge:{username}";
}
