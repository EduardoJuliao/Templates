# TreatySoftware DbRunner Template

**Package ID:** `TreatySoftware.Templates.DbRunner`
**Short name:** `ts-dbrunner`

## Overview

A .NET 8 console application template that applies SQL Server schema migration scripts using [DbUp](https://dbup.readthedocs.io). Designed as a dedicated deployment step — it creates the database if absent, then runs all embedded `.sql` scripts in order. Integrates with Octopus Deploy for environment-specific configuration.

## Installation

```bash
dotnet new install TreatySoftware.Templates.DbRunner
```

## Usage

```bash
dotnet new ts-dbrunner -n MyProject.DbRunner
```

## Template Parameters

| Parameter | Type | Description |
|---|---|---|
| `name` | string | Project name — also used as the application name in log output |

## Project Structure

```
Program.cs              — Entry point: reads connection string, runs migrations, returns exit code
DbUpgradeRunner.cs      — DbUp setup: ensures database exists, discovers scripts, executes upgrade
DbUpLogger.cs           — Bridges DbUp's IUpgradeLog to Microsoft.Extensions.Logging.ILogger
Scripts/                — Place your .sql migration scripts here (auto-discovered as embedded resources)
appsettings.json        — Connection string and logging config (Octopus token-parameterized)
```

## Dependencies

| Package | Purpose |
|---|---|
| `dbup-core` | Migration engine |
| `dbup-sqlserver` | SQL Server provider for DbUp |
| `Microsoft.EntityFrameworkCore.SqlServer` | `EnsureDatabase.For.SqlDatabase` support |
| `TreatySoftware.LogManager` | Serilog wrapper (Console, File, Seq, Datadog) |

## How to Add Migration Scripts

1. Create a `.sql` file under `Scripts/` (subdirectories are supported).
2. In the `.csproj`, ensure it is included as an embedded resource:
   ```xml
   <ItemGroup>
     <EmbeddedResource Include="Scripts\**\*.sql" />
   </ItemGroup>
   ```
   This is already configured in the template.
3. Scripts are executed in alphabetical order by resource name. Use a naming convention like `001_InitialSchema.sql`, `002_AddUsersTable.sql` to control execution order.

## Connection String

Pass the connection string as the first command-line argument:

```bash
dotnet run -- "Server=myserver;Database=mydb;..."
```

Or configure it in `appsettings.json` under `DbRunnerConnectionString`.

## Exit Codes

| Code | Meaning |
|---|---|
| `0` | All scripts applied successfully |
| `-1` | One or more scripts failed |

These codes integrate with Octopus Deploy and Azure DevOps pipeline step success/failure detection.

## Integration with Other Templates

| Template | How to combine |
|---|---|
| `ts-repositoryintegrationtests` | Call `DbRunner` from `DatabaseCreation.InitializeDatabase()` in the test fixture to apply the schema before tests run |
| `ts-efrepository` | Use DbRunner to create the schema; EF Core manages queries but DbRunner manages migrations |

## Getting Started

1. Scaffold: `dotnet new ts-dbrunner -n MyProject.DbRunner`
2. Add your `.sql` migration scripts to the `Scripts/` folder.
3. Update `appsettings.json` with your connection string.
4. Run as a deployment step: `dotnet run -- "YourConnectionString"`

## Notes

- Scripts are executed with a 30-minute timeout per script. Adjust in `DbUpgradeRunner.cs` for long-running data migrations.
- DbUp tracks which scripts have already been executed in a `SchemaVersions` table — re-running the tool is safe and idempotent.
- All `appsettings.json` values use `#{...}` Octopus Deploy variable substitution tokens.
