# Services — Demo Stubs

This folder contains two services that are **demonstration stubs only**:

| File | Purpose |
|---|---|
| `IPasswordResetService` / `PasswordResetService` | Forgot-password flow: token generation, storage, email dispatch |
| `ITwoFactorService` / `TwoFactorService` | TOTP 2FA: setup, enable, disable, code validation |

---

## Why are these stubs?

These services exist so the template compiles and runs as a self-contained demo **without** requiring a full infrastructure stack. Each one uses `IMemoryCache` for storage and logs instead of actually sending emails or validating real TOTP codes.

**They are not production-ready.** Specifically:

- `PasswordResetService` logs the reset URL to the console instead of sending an email.
- `TwoFactorService.ValidateCodeAsync` accepts any 6-digit number — it does **not** verify the actual TOTP value.
- Both use in-memory cache, which is **not** shared across server instances and is lost on restart.

---

## What to do before going to production

### Option A — Using `TreatySoftware.Templates.Domain` alongside this template (recommended)

The Domain template already has the proper implementations:

- `IUserService.ForgotPasswordAsync` / `ResetPasswordAsync` — uses `ICacheService` + `ISMTPService` + `IEmailFactory`.
- `ITwoFactorService` / `TwoFactorService` — uses `ICacheService` for secret storage with TODO markers for Otp.NET.

**Steps:**
1. Add a `<ProjectReference>` to your Domain project in the WebApi `.csproj`.
2. Delete `PasswordResetService.cs`, `IPasswordResetService.cs`, `TwoFactorService.cs`, `ITwoFactorService.cs` from this folder.
3. In `AuthController.cs`, replace `IPasswordResetService` injection with `IUserService` (Domain).
4. In `Program.cs`, replace the stub registrations with Domain service registrations and wire up `ICacheService`, `ISMTPService`, and `IBaseRepository<UserEntity>` implementations.

### Option B — Standalone WebApi (no Domain template)

Replace each stub with a real implementation:

**`PasswordResetService`:**
- Wire up a real email provider (SendGrid, MailKit/SMTP, Azure Communication Services, AWS SES).
- Store reset tokens in your database with an expiry column instead of `IMemoryCache`.
- Look up the user by email before issuing a token.
- Hash the new password (BCrypt / PBKDF2) before saving.

**`TwoFactorService`:**
- Replace `IMemoryCache` with a column on your user table (`TotpSecret`).
- Replace the format-only validation with [Otp.NET](https://github.com/kspearrin/Otp.NET):
  ```
  dotnet add package Otp.NET
  ```
  ```csharp
  var totp = new OtpNet.Totp(Base32Encoding.ToBytes(secret));
  return totp.VerifyTotp(code, out _, new VerificationWindow(previous: 1, future: 1));
  ```

---

## Also in this folder

| File | Status |
|---|---|
| `ITokenService` / `TokenService` | Production-ready JWT access + refresh token service using `IMemoryCache`. Replace cache with a database table for multi-instance deployments. |
