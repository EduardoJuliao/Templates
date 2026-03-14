//#if (includeAuth)
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using System.Collections.Concurrent;
using System.Security.Cryptography;
//#endif

var builder = WebApplication.CreateBuilder(args);

//#if (includeAuth)
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Strict;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        options.SlidingExpiration = true;
        options.ExpireTimeSpan = TimeSpan.FromHours(8);
        // Return HTTP status codes instead of redirects (SPA-friendly)
        options.Events.OnRedirectToLogin = ctx =>
        {
            ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };
        options.Events.OnRedirectToAccessDenied = ctx =>
        {
            ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        };
    });
builder.Services.AddAuthorization();
//#endif

var app = builder.Build();

app.UseHttpsRedirection();
app.UseStaticFiles();

//#if (includeAuth)
app.UseAuthentication();
app.UseAuthorization();

// In-memory stores — replace with database / distributed cache in production
var passwordResetTokens = new ConcurrentDictionary<string, (string Username, DateTimeOffset Expiry)>();
var twoFactorSecrets    = new ConcurrentDictionary<string, string>();
var twoFactorEnabled    = new ConcurrentDictionary<string, bool>();

app.MapPost("/api/auth/login", async (LoginRequest req, HttpContext ctx) =>
{
    // TODO: validate credentials against your IUserService
    // Replace this placeholder with real credential verification:
    if (string.IsNullOrWhiteSpace(req.Username) || string.IsNullOrWhiteSpace(req.Password))
        return Results.BadRequest(new { message = "Username and password are required." });

    // Example hardcoded check — replace with: await userService.VerifyCredentialsAsync(...)
    if (!req.Username.Equals("JohnDoe", StringComparison.OrdinalIgnoreCase) || req.Password != "Pass123!")
        return Results.Unauthorized();

    var claims = new List<System.Security.Claims.Claim>
    {
        new(System.Security.Claims.ClaimTypes.Name, req.Username),
    };
    var identity = new System.Security.Claims.ClaimsIdentity(
        claims, CookieAuthenticationDefaults.AuthenticationScheme);
    var principal = new System.Security.Claims.ClaimsPrincipal(identity);
    await ctx.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, principal);

    return Results.Ok(new { username = req.Username });
});

app.MapPost("/api/auth/logout", async (HttpContext ctx) =>
{
    await ctx.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
    return Results.NoContent();
});

app.MapGet("/api/auth/me", (HttpContext ctx) =>
{
    if (ctx.User.Identity?.IsAuthenticated != true)
        return Results.Unauthorized();

    return Results.Ok(new
    {
        username = ctx.User.Identity.Name,
        isAuthenticated = true,
        roles = ctx.User.Claims
            .Where(c => c.Type == System.Security.Claims.ClaimTypes.Role)
            .Select(c => c.Value)
            .ToArray(),
    });
}).RequireAuthorization();

// ── Forgot Password ────────────────────────────────────────────────────────────

app.MapPost("/api/auth/forgot-password", (ForgotPasswordRequest req) =>
{
    // Always return 200 to prevent user-enumeration attacks
    if (string.IsNullOrWhiteSpace(req.Email))
        return Results.Ok(new { message = "If the account exists, a reset link has been sent." });

    // TODO: Look up user by email in your IUserService
    var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLower();
    passwordResetTokens[token] = ("JohnDoe", DateTimeOffset.UtcNow.AddMinutes(15));

    // TODO: Send email via your IEmailService with link: /reset-password?token={token}
    // ⚠️  Debug only — remove debugToken from the production response
    return Results.Ok(new { message = "If the account exists, a reset link has been sent.", debugToken = token });
});

app.MapPost("/api/auth/reset-password", (ResetPasswordRequest req) =>
{
    if (string.IsNullOrWhiteSpace(req.Token) || string.IsNullOrWhiteSpace(req.NewPassword))
        return Results.BadRequest(new { message = "Token and new password are required." });

    if (!passwordResetTokens.TryRemove(req.Token, out var entry) || entry.Expiry < DateTimeOffset.UtcNow)
        return Results.BadRequest(new { message = "Invalid or expired reset link." });

    // TODO: Hash the new password (BCrypt or ASP.NET Core Identity PasswordHasher)
    // TODO: Update the user's password hash in your user store
    return Results.Ok(new { message = "Password updated. You can now sign in." });
});

// ── Two-Factor Authentication ──────────────────────────────────────────────────
// Production: dotnet add package Otp.NET  (TOTP generation + validation)

app.MapGet("/api/auth/2fa/setup", (HttpContext ctx) =>
{
    if (ctx.User.Identity?.IsAuthenticated != true) return Results.Unauthorized();
    var username = ctx.User.Identity.Name!;

    var secretBytes = RandomNumberGenerator.GetBytes(20);
    var secret = ToBase32(secretBytes); // Base32 is required by all authenticator apps
    twoFactorSecrets[username] = secret;

    // Standard otpauth URI — scan with Google Authenticator, Authy, Microsoft Authenticator, etc.
    var issuer  = Uri.EscapeDataString("TreatySoftware");
    var account = Uri.EscapeDataString(username);
    var otpUri  = $"otpauth://totp/{issuer}:{account}?secret={secret}&issuer={issuer}&algorithm=SHA1&digits=6&period=30";

    // TODO: Persist secret to your user store instead of the in-memory dictionary
    return Results.Ok(new { secret, otpUri, hint = "Encode otpUri as a QR code on the client (e.g. qrcode.react)" });
}).RequireAuthorization();

app.MapPost("/api/auth/2fa/enable", (TwoFactorRequest req, HttpContext ctx) =>
{
    if (ctx.User.Identity?.IsAuthenticated != true) return Results.Unauthorized();
    var username = ctx.User.Identity.Name!;

    if (!twoFactorSecrets.TryGetValue(username, out _))
        return Results.BadRequest(new { message = "Start setup first: GET /api/auth/2fa/setup" });

    // TODO: Replace with Otp.NET validation:
    //   var totp = new Totp(Base32Encoding.ToBytes(secret));
    //   if (!totp.VerifyTotp(req.Code, out _, VerificationWindow.RfcSpecifiedNetworkDelay)) ...
    if (!IsValidTotpFormat(req.Code))
        return Results.BadRequest(new { message = "Enter the 6-digit code from your authenticator app." });

    twoFactorEnabled[username] = true;
    // TODO: Persist to your user store
    return Results.Ok(new { message = "Two-factor authentication enabled." });
}).RequireAuthorization();

app.MapPost("/api/auth/2fa/disable", (TwoFactorRequest req, HttpContext ctx) =>
{
    if (ctx.User.Identity?.IsAuthenticated != true) return Results.Unauthorized();
    var username = ctx.User.Identity.Name!;

    // TODO: Validate TOTP code before disabling to prevent unauthorised removal
    if (!IsValidTotpFormat(req.Code))
        return Results.BadRequest(new { message = "Enter the 6-digit code from your authenticator app." });

    twoFactorEnabled.TryRemove(username, out _);
    twoFactorSecrets.TryRemove(username, out _);
    // TODO: Persist to your user store
    return Results.Ok(new { message = "Two-factor authentication disabled." });
}).RequireAuthorization();

app.MapPost("/api/auth/2fa/verify", async (TwoFactorRequest req, HttpContext ctx) =>
{
    // Second step of login when 2FA is enabled (called after password passes)
    // TODO: Retrieve the pending-login username from a temporary session / distributed cache
    // TODO: Look up the user's TOTP secret from your user store
    // TODO: Validate with Otp.NET (see /api/auth/2fa/enable above)
    if (!IsValidTotpFormat(req.Code))
        return Results.Unauthorized();

    // TODO: Issue the auth cookie for the pending user:
    //   var claims = new List<Claim> { new(ClaimTypes.Name, pendingUsername) };
    //   var principal = new ClaimsPrincipal(new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme));
    //   await ctx.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, principal);
    return Results.Ok(new { message = "Verification successful." });
});
//#endif

// Example API endpoint — replace with your domain controllers/services
app.MapGet("/api/example", () => new { Message = "Hello from the BFF" });

// Catch-all: hand off to React Router for client-side navigation
app.MapFallbackToFile("index.html");

app.Run();

// ── Helpers ───────────────────────────────────────────────────────────────────

// Base32 encoding (RFC 4648) — required by all authenticator apps for TOTP secrets
static string ToBase32(byte[] data)
{
    const string alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    var result = new System.Text.StringBuilder((data.Length * 8 + 4) / 5);
    int buffer = 0, bitsLeft = 0;
    foreach (var b in data)
    {
        buffer = (buffer << 8) | b;
        bitsLeft += 8;
        while (bitsLeft >= 5)
        {
            bitsLeft -= 5;
            result.Append(alphabet[(buffer >> bitsLeft) & 0x1F]);
        }
    }
    if (bitsLeft > 0)
        result.Append(alphabet[(buffer << (5 - bitsLeft)) & 0x1F]);
    return result.ToString();
}

// Format check only — replace body with Otp.NET TOTP validation in production
static bool IsValidTotpFormat(string code) =>
    code.Length == 6 && code.All(char.IsDigit);
//#endif


//#if (includeAuth)
record LoginRequest(string Username, string Password);
record ForgotPasswordRequest(string Email);
record ResetPasswordRequest(string Token, string NewPassword);
record TwoFactorRequest(string Code);

