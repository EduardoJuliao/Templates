# TreatySoftware Background Service Template

**Package ID:** `TreatySoftware.Templates.BackgroundService`
**Short name:** `ts-backgroundservice`

## Overview

A .NET 8 Worker Service template that hosts Hangfire background jobs with a secured web dashboard. Runs as a Windows Service or Linux systemd service and uses `TreatySoftware.LogManager` for structured logging to Console, File, Seq, Teams Webhook, and Datadog.

## Installation

```bash
dotnet new install TreatySoftware.Templates.BackgroundService
```

## Usage

```bash
dotnet new ts-backgroundservice -n MyProject.Jobs
dotnet new ts-backgroundservice -n MyProject.Jobs --serviceName "MyJobService" --addExamples true
```

## Template Parameters

| Parameter | Type | Default | Description |
|---|---|---|---|
| `--serviceName` | string | `MyBackgroundService` | Windows Service / systemd service name |
| `--dashboardPort` | integer | `5000` | Port the Hangfire dashboard listens on |
| `--addExamples` | bool | `false` | Includes `ExampleJobs.cs`, `DataProcessingJob.cs`, and `HangfireJobScheduler.cs` with sample fire-and-forget, delayed, recurring, chained, and batch jobs |

## Project Structure

```
Jobs/
  ExampleJobs.cs           — Sample job methods: fire-and-forget, delayed, progress, retry (--addExamples)
  DataProcessingJob.cs     — Batch processing and cleanup job examples (--addExamples)
Extensions/
  HangfireJobScheduler.cs  — Registers recurring and scheduled jobs on startup (--addExamples)
Filters/
  HangfireAuthorizationFilter.cs  — Dashboard auth: IP whitelist, localhost, Identity, or API key
Middlewares/
  HangfireDashboardInjectionMiddleware.cs  — Injects logout button into dashboard HTML
Pages/
  HangfireLoginPage.cs     — Inline HTML/CSS login page for dashboard access
.install-scripts/
  Install-WindowsService.ps1  — Windows Service installation script
  install-ubuntu-service.sh   — Linux systemd service installation script
Program.cs                 — Bootstrap: Hangfire server, dashboard, login endpoint
appsettings.json           — Octopus Deploy token-parameterized config
```

## Dependencies

| Package | Purpose |
|---|---|
| `Hangfire.Core` | Job scheduling engine |
| `Hangfire.AspNetCore` | ASP.NET Core integration and dashboard |
| `Hangfire.Console` | Progress bars and real-time log output in the dashboard |
| `Hangfire.InMemory` | In-memory job storage (replace with SQL/Redis for production) |
| `Microsoft.Extensions.Hosting.WindowsServices` | Windows Service hosting |
| `Microsoft.Extensions.Hosting.Systemd` | Linux systemd hosting |
| `TreatySoftware.LogManager` | Serilog wrapper (Console, File, Seq, Datadog, Teams) |

## Dashboard Security

Four strategies are available in `HangfireAuthorizationFilter` — configure in `Program.cs`:

| Strategy | Description |
|---|---|
| `LocalRequestsOnly` | Localhost connections only (default for development) |
| `IpWhitelist` | Allow list of IP addresses |
| `AspNetCoreIdentity` | Requires authenticated user in a specific role |
| `ApiKey` | API key via `X-Hangfire-Api-Key` header or `api_key` query string |

All comparisons use `CryptographicOperations.FixedTimeEquals` to prevent timing attacks.

## Job Storage

The template ships with `Hangfire.InMemory`. For production, replace with a persistent store:

```bash
dotnet add package Hangfire.SqlServer
# or
dotnet add package Hangfire.Pro.Redis
```

```csharp
// In Program.cs, replace:
options.UseInMemoryStorage()
// With:
options.UseSqlServerStorage(connectionString)
```

## Service Installation

**Windows:**
```powershell
.\.install-scripts\Install-WindowsService.ps1
```

**Linux (systemd):**
```bash
sudo bash .install-scripts/install-ubuntu-service.sh
```

## Getting Started

1. Scaffold: `dotnet new ts-backgroundservice -n MyProject.Jobs --addExamples true`
2. Update `appsettings.json` with logging sinks and dashboard credentials.
3. Replace `Hangfire.InMemory` with a production job store.
4. Add your own job classes and register them in `HangfireJobScheduler`.
5. Run: `dotnet run`
6. Open dashboard: `http://localhost:{dashboardPort}/hangfire`

## Notes

- All `appsettings.json` values use `#{...}` Octopus Deploy variable substitution tokens.
- The `HangfireDashboardInjectionMiddleware` buffers responses to inject the logout button. It only activates on `/hangfire` paths to avoid impacting non-dashboard traffic.
- Named queues `critical`, `default`, and `low` are configured by default. Add queue-specific workers by adjusting `WorkerCount` per queue in `Program.cs`.
