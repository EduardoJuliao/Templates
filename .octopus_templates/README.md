# Octopus Deploy — Variables Reference

This folder contains the Octopus Configuration as Code (OCL) files used as a kick-start for new projects.
Copy the contents into your project's `.octopus/` folder and fill in the empty values before your first deployment.

## Environments

All variables are scoped to one or more of the following environments:

| Slug | Display Name |
|------|-------------|
| `development` | Development |
| `qa` | QA |
| `uat` | UAT |
| `production` | Production |

---

## Sensitive Variables

The following variables should be marked **Sensitive** in Octopus before entering their values.
They are left empty in `variables.ocl` intentionally — never commit real credentials.

| Variable | Project |
|----------|---------|
| `WebApi.ConnectionString` | WebApi |
| `WebApi.Serilog.Seq.ApiKey` | WebApi |
| `WebApi.Serilog.TeamsWebHook.Url` | WebApi |
| `DbRunner.ConnectionString` | DbRunner |
| `DbRunner.Serilog.Seq.ApiKey` | DbRunner |
| `BackgroundService.Serilog.Seq.ApiKey` | BackgroundService |
| `BackgroundService.Serilog.TeamsWebHook.Url` | BackgroundService |

---

## WebApi

### Connection

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `WebApi.ConnectionString` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Full ADO.NET connection string. **Sensitive.** |

### Logging — General

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `WebApi.Serilog.OverrideMinimumLevel` | `Verbose` | `Verbose` | `Debug` | `Information` | Serilog minimum level override |

### Logging — Console

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `WebApi.Serilog.Console.Enabled` | `true` | `true` | `true` | `true` | Enable console sink |

### Logging — Seq

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `WebApi.Serilog.Seq.Enabled` | `true` | `true` | `true` | `true` | Enable Seq sink |
| `WebApi.Serilog.Seq.URL` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Seq server URL, e.g. `http://seq:5341` |
| `WebApi.Serilog.Seq.ApiKey` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Seq API key. **Sensitive.** |

### Logging — Physical Log

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `WebApi.Serilog.PhysicalLog.Enabled` | `true` | `true` | `true` | `true` | Enable file sink |
| `WebApi.Serilog.PhysicalLog.Path` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Log file path, e.g. `C:\Logs\MyApp\WebApi\logs-.txt` |
| `WebApi.Serilog.PhysicalLog.FileSizeLimitBytes` | `10485760` | `10485760` | `10485760` | `10485760` | 10 MB default. Adjust per environment if needed. |
| `WebApi.Serilog.PhysicalLog.RollOnFileSizeLimit` | `true` | `true` | `true` | `true` | Roll to new file when size limit reached |
| `WebApi.Serilog.PhysicalLog.RetainedFileCountLimit` | `5` | `5` | `5` | `5` | Number of rolled files to keep |
| `WebApi.Serilog.PhysicalLog.RollingInterval` | `Day` | `Day` | `Day` | `Day` | `Infinite`, `Year`, `Month`, `Day`, `Hour`, `Minute` |

### Logging — Teams Webhook

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `WebApi.Serilog.TeamsWebHook.Enabled` | `false` | `false` | `true` | `true` | Disable in lower environments to avoid noise |
| `WebApi.Serilog.TeamsWebHook.Url` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Incoming webhook connector URL. **Sensitive.** |

---

## DbRunner

### Connection

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `DbRunner.ConnectionString` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Full ADO.NET connection string. **Sensitive.** Should point to the same database as WebApi. |

### Logging — General

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `DbRunner.Serilog.OverrideMinimumLevel` | `Verbose` | `Verbose` | `Debug` | `Information` | Serilog minimum level override |

### Logging — Console

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `DbRunner.Serilog.Console.Enabled` | `true` | `true` | `true` | `true` | Enable console sink |

### Logging — Seq

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `DbRunner.Serilog.Seq.Enabled` | `true` | `true` | `true` | `true` | Enable Seq sink |
| `DbRunner.Serilog.Seq.URL` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Seq server URL |
| `DbRunner.Serilog.Seq.ApiKey` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Seq API key. **Sensitive.** |

### Logging — Physical Log

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `DbRunner.Serilog.PhysicalLog.Enabled` | `true` | `true` | `true` | `true` | Enable file sink |
| `DbRunner.Serilog.PhysicalLog.Path` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Log file path, e.g. `C:\Logs\MyApp\DbRunner\logs-.txt` |
| `DbRunner.Serilog.PhysicalLog.FileSizeLimitBytes` | `10485760` | `10485760` | `10485760` | `10485760` | 10 MB default |
| `DbRunner.Serilog.PhysicalLog.RollOnFileSizeLimit` | `true` | `true` | `true` | `true` | |
| `DbRunner.Serilog.PhysicalLog.RetainedFileCountLimit` | `5` | `5` | `5` | `5` | |
| `DbRunner.Serilog.PhysicalLog.RollingInterval` | `Day` | `Day` | `Day` | `Day` | |

---

## BackgroundService (Hangfire)

### Hosting

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `BackgroundService.Urls` | `http://localhost:5000` | `http://localhost:5000` | `http://localhost:5000` | `http://localhost:5000` | ASP.NET Core listening URL. Use `http://*:PORT` to bind on all interfaces. |

### Logging — General

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `BackgroundService.Serilog.OverrideMinimumLevel` | `Verbose` | `Verbose` | `Debug` | `Information` | Serilog minimum level override |

### Logging — Console

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `BackgroundService.Serilog.Console.Enabled` | `true` | `true` | `true` | `true` | Enable console sink |

### Logging — Seq

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `BackgroundService.Serilog.Seq.Enabled` | `true` | `true` | `true` | `true` | Enable Seq sink |
| `BackgroundService.Serilog.Seq.URL` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Seq server URL |
| `BackgroundService.Serilog.Seq.ApiKey` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Seq API key. **Sensitive.** |

### Logging — Physical Log

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `BackgroundService.Serilog.PhysicalLog.Enabled` | `true` | `true` | `true` | `true` | Enable file sink |
| `BackgroundService.Serilog.PhysicalLog.Path` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Log file path, e.g. `C:\Logs\MyApp\BackgroundService\logs-.txt` |
| `BackgroundService.Serilog.PhysicalLog.FileSizeLimitBytes` | `10485760` | `10485760` | `10485760` | `10485760` | 10 MB default |
| `BackgroundService.Serilog.PhysicalLog.RollOnFileSizeLimit` | `true` | `true` | `true` | `true` | |
| `BackgroundService.Serilog.PhysicalLog.RetainedFileCountLimit` | `5` | `5` | `5` | `5` | |
| `BackgroundService.Serilog.PhysicalLog.RollingInterval` | `Day` | `Day` | `Day` | `Day` | |

### Logging — Teams Webhook

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `BackgroundService.Serilog.TeamsWebHook.Enabled` | `false` | `false` | `true` | `true` | Disable in lower environments to avoid noise |
| `BackgroundService.Serilog.TeamsWebHook.Url` | _(fill in)_ | _(fill in)_ | _(fill in)_ | _(fill in)_ | Incoming webhook connector URL. **Sensitive.** |

### Hangfire

| Variable | Dev | QA | UAT | Production | Notes |
|----------|-----|----|-----|------------|-------|
| `BackgroundService.Hangfire.WorkerCount` | `2` | `2` | `4` | `4` | Number of worker threads. Leave empty to use `ProcessorCount * 2`. |
| `BackgroundService.Hangfire.ServerName` | _(empty)_ | _(empty)_ | _(empty)_ | _(empty)_ | Hangfire server identifier. Leave empty to auto-generate as `{MachineName}:{Guid}`. |
| `BackgroundService.Hangfire.Dashboard.Title` | `Background Jobs Dashboard - Development` | `Background Jobs Dashboard - QA` | `Background Jobs Dashboard - UAT` | `Background Jobs Dashboard - Production` | Title shown in the Hangfire UI |
| `BackgroundService.Hangfire.Dashboard.AllowLocalOnly` | `true` | `true` | `false` | `false` | Restrict dashboard access to localhost. Set `false` when role-based auth is configured. |
| `BackgroundService.Hangfire.Dashboard.RequiredRole` | _(empty)_ | _(empty)_ | `Administrator` | `Administrator` | Role required to access the dashboard. Empty = no role check (rely on `AllowLocalOnly`). |
