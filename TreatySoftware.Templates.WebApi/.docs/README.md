# TreatySoftware Web API Template

**Package ID:** `TreatySoftware.Templates.WebApi`
**Short name:** `ts-webapi`

## Overview

A production-oriented ASP.NET Core 8 Web API template with JWT authentication (access + refresh tokens), Swagger/OpenAPI, Serilog structured logging, response compression, OpenTelemetry, and localization middleware baked in. Designed to be the HTTP entry point in a layered architecture alongside `ts-domain`.

## Installation

```bash
dotnet new install TreatySoftware.Templates.WebApi
```

## Usage

```bash
dotnet new ts-webapi -n MyProject.Api
dotnet new ts-webapi -n MyProject.Api --addExamples true
```

## Template Parameters

| Parameter | Type | Default | Description |
|---|---|---|---|
| `--addExamples` | bool | `false` | Includes `ExampleController`, `ExampleRequest`, and `ExampleHostedService` |

## Project Structure

```
Controllers/
  AuthController.cs      — Login, refresh, logout, forgot-password, 2FA endpoints
  ExampleController.cs   — CRUD example (requires --addExamples)
Extensions/
  DependencyInjectionExtensions.cs  — Auto-registration helpers for repositories and domain services
HostedServices/
  ExampleHostedService.cs  — Background IHostedService example (requires --addExamples)
Middlewares/
  ApiResponseWrapperMiddleware.cs  — Wraps all responses in a standard envelope
  ExceptionHandlingMiddleware.cs   — Global exception handler → structured error response
  LocalizationMiddleware.cs        — Sets culture from Accept-Language header
Models/Auth/             — Request/response record types for auth endpoints
Requests/                — Request models for other controllers
Services/
  ITokenService / TokenService     — JWT access + refresh token generation and validation
  IPasswordResetService / ...      — ⚠️ Demo stub (see Services/README.md)
  ITwoFactorService / ...          — ⚠️ Demo stub (see Services/README.md)
Swagger/
  AuthorizeCheckOperationFilter    — Adds lock icon to [Authorize] endpoints in Swagger UI
  CustomHeaderOperationFilter      — Adds custom header parameters to Swagger operations
Program.cs               — Application bootstrap
appsettings.json         — Configuration (Octopus Deploy token-parameterized)
```

## Dependencies

| Package | Purpose |
|---|---|
| `Microsoft.AspNetCore.Authentication.JwtBearer` | JWT Bearer authentication middleware |
| `Swashbuckle.AspNetCore` | Swagger / OpenAPI UI and generation |
| `TreatySoftware.LogManager` | Serilog wrapper with Console, File, Seq, and Datadog sinks |
| `OpenTelemetry.*` | Distributed tracing and metrics (AspNetCore, Http, Runtime) |
| `Microsoft.Extensions.Http.Resilience` | Polly-based HTTP resilience policies |
| `Microsoft.Extensions.ServiceDiscovery` | .NET Aspire service discovery support |

## Auth Flow

The template uses JWT Bearer tokens with a refresh token rotation pattern:

```
POST /api/auth/login        → { accessToken, refreshToken, expiresAt }
POST /api/auth/refresh      → rotated { accessToken, refreshToken, expiresAt }
POST /api/auth/logout       → 204 (revokes refresh token)
GET  /api/auth/me           → decoded claims [Authorize]
POST /api/auth/forgot-password  → sends reset link (stub — see Services/README.md)
POST /api/auth/reset-password   → applies new password
GET  /api/auth/2fa/setup        → returns TOTP secret + QR URI [Authorize]
POST /api/auth/2fa/enable        → confirms and activates 2FA [Authorize]
POST /api/auth/2fa/disable       → deactivates 2FA [Authorize]
POST /api/auth/2fa/verify        → TOTP challenge step (issues tokens)
```

## Integration with Other Templates

| Template | How to combine |
|---|---|
| `ts-domain` | Add a `<ProjectReference>` to the Domain project; replace the `IPasswordResetService` and `ITwoFactorService` stubs in `Services/` with the Domain implementations (see `Services/README.md`) |
| `ts-efrepository` | Register `AppDbContext` and `BaseRepository<T>` in `Program.cs`; update `DependencyInjectionExtensions` with the correct assemblies |
| `ts-mongorepository` | Add the MongoDB project reference; update `DependencyInjectionExtensions` similarly |

## Getting Started

1. Scaffold: `dotnet new ts-webapi -n MyProject.Api`
2. Update `appsettings.json` with your connection string and JWT secret.
3. Replace `DevUsers` in `AuthController.cs` with real credential validation.
4. Replace stub services in `Services/` with real implementations (see `Services/README.md`).
5. Run: `dotnet run`
6. Open Swagger UI: `https://localhost:{port}/swagger`

## Notes

- All `appsettings.json` values use `#{...}` Octopus Deploy variable substitution tokens. Replace these with environment-specific values or use .NET user secrets for local development.
- `TokenService` stores refresh tokens in `IMemoryCache`. For multi-instance deployments, replace with a distributed cache or database table.
