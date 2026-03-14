# TreatySoftware Domain Library Template

**Package ID:** `TreatySoftware.Templates.Domain`
**Short name:** `ts-domain`

## Overview

A .NET 8 class library template for the business logic layer in a layered / clean architecture. Provides DDD-style building blocks: repository interfaces, domain services, entities, DTOs, value objects, domain exceptions, auth abstractions, and infrastructure service ports (email, caching, SMTP).

This template has no infrastructure dependencies — it contains only abstractions and business logic. Implementations (EF Core, MongoDB, Redis, SMTP) live in separate projects that reference this one.

## Installation

```bash
dotnet new install TreatySoftware.Templates.Domain
```

## Usage

```bash
dotnet new ts-domain -n MyProject.Domain
dotnet new ts-domain -n MyProject.Domain --addAuth true
```

## Template Parameters

| Parameter | Type | Default | Description |
|---|---|---|---|
| `--addAuth` | bool | `false` | Includes `UserEntity`, `UserService`, `IUserService`, `IPasswordHasher`, `PasswordHasherService`, `ICurrentUser`, `LoginInput`, `RegisterUserInput`, `UserResult`, and auth-related factory/service interfaces |

## Project Structure

```
Common/
  Enums/              — Shared enumerations
  Exceptions/
    DomainException.cs  — Typed exception with error key + message
  Extensions/
    StringExtensions.cs — Utility string helpers
Dtos/
  Inputs/             — Command-style input models (what comes IN to domain services)
  Results/            — Read-side projection models (what goes OUT)
Entities/
  ExampleEntity.cs    — Placeholder entity with audit columns
  UserEntity.cs       — User entity with BCrypt password hash (--addAuth)
Factories/
  EmailFactory.cs     — Fluent builder for System.Net.Mail.MailMessage
Interfaces/
  Auth/
    ICurrentUser.cs       — Abstraction for reading the authenticated user from HTTP context
    IPasswordHasher.cs    — Hash + verify password interface
  Factories/
    IEmailFactory.cs      — Fluent email builder interface
  Repository/
    IBaseRepository.cs    — Full generic CRUD + aggregation + projection contract
  Services/
    ICacheService.cs      — Async cache port (get, set, remove, exists, get-or-set)
    IExampleService.cs    — Example service interface
    ISMTPService.cs       — Email sending port (send a pre-built MailMessage)
    ITwoFactorService.cs  — TOTP 2FA lifecycle (setup, enable, validate, disable)
    IUserService.cs       — User CRUD + credential verification + password reset (--addAuth)
Services/
  ExampleService.cs       — Example domain service implementation
  PasswordHasherService.cs — BCrypt wrapper (--addAuth)
  TwoFactorService.cs      — TOTP stub using ICacheService (replace with Otp.NET)
  UserService.cs           — User management using IBaseRepository + ICacheService + ISMTPService (--addAuth)
```

## Dependencies

| Package | Purpose |
|---|---|
| `Microsoft.Extensions.Logging.Abstractions` | `ILogger<T>` injection in services |
| `BCrypt.Net-Next` | Password hashing in `PasswordHasherService` (`--addAuth` only) |

## Key Patterns

### Repository Port

`IBaseRepository<TEntity>` defines the full data-access contract. Implementations live in `ts-efrepository` or `ts-mongorepository`. Domain services depend only on the interface.

### Infrastructure Ports

`ICacheService` and `ISMTPService` are ports (interfaces) that the Domain defines but does not implement. Implementations (Redis, in-memory, SMTP, SendGrid) are registered from the infrastructure/WebApi layer.

### Password Reset Flow (--addAuth)

`IUserService.ForgotPasswordAsync(email, resetLinkBaseUrl)`:
1. Looks up user by email via `IBaseRepository<UserEntity>`
2. Generates a cryptographically random token (`RandomNumberGenerator`)
3. Stores it in `ICacheService` with a 15-minute expiry
4. Builds an HTML email via `EmailFactory` and dispatches it via `ISMTPService`

`IUserService.ResetPasswordAsync(token, newPassword)`:
1. Retrieves the username from `ICacheService` using the token
2. Hashes the new password via `IPasswordHasher`
3. Updates the entity via `IBaseRepository<UserEntity>.UpdateAsync`
4. Removes the token from cache

### 2FA Flow

`ITwoFactorService` provides the full TOTP lifecycle backed by `ICacheService` as a stub store. Replace cache storage with a database column and the format-only code validation with [Otp.NET](https://github.com/kspearrin/Otp.NET) for production.

## Integration with Other Templates

| Template | Role |
|---|---|
| `ts-webapi` | Adds a `<ProjectReference>` to this project; `AuthController` calls `IUserService` and `ITwoFactorService` |
| `ts-efrepository` | Implements `IBaseRepository<TEntity>` using EF Core |
| `ts-mongorepository` | Implements `IBaseRepository<TEntity>` using MongoDB |

## Getting Started

1. Scaffold: `dotnet new ts-domain -n MyProject.Domain --addAuth true`
2. Add a `<ProjectReference>` from your WebApi project to this library.
3. Add a `<ProjectReference>` from your repository project (`ts-efrepository` or `ts-mongorepository`) to this library.
4. Register implementations of `ICacheService`, `ISMTPService`, `IPasswordHasher`, and `IBaseRepository<T>` in `Program.cs` of the WebApi project.
5. Replace TODOs in `TwoFactorService.cs` with `Otp.NET` validation.

## Notes

- `TwoFactorService` and `UserService` use `ICacheService` as a stub persistence layer. In production, 2FA secrets and reset tokens should be stored in your database.
- `EmailFactory` wraps `System.Net.Mail.MailMessage` for convenience. The actual sending is delegated to `ISMTPService`.
