# TreatySoftware Repository Integration Tests Template

**Package ID:** `TreatySoftware.Templates.RepositoryIntegrationTests`
**Short name:** `ts-repositoryintegrationtests`

## Overview

A .NET 8 xUnit v3 integration test template for database-driven repository layer tests. Uses a hybrid fixture that automatically selects Docker-based SQL Server containers for local development and SQL Server LocalDB for Azure DevOps pipeline agents — no configuration required.

## Installation

```bash
dotnet new install TreatySoftware.Templates.RepositoryIntegrationTests
```

## Usage

```bash
dotnet new ts-repositoryintegrationtests -n MyProject.Repository.Tests
```

## Project Structure

```
DatabaseFixture.cs        — Entry fixture; auto-detects environment and delegates to the right provider
SqlContainerFixture.cs    — Spins up mcr.microsoft.com/mssql/server:2019-latest via Testcontainers
SqlLocalDbFixture.cs      — Connects to (localdb)\MSSQLLocalDB for Azure DevOps agents
DatabaseCreation.cs       — Stub for applying schema/seed data (DbRunner or raw SQL)
```

## Dependencies

| Package | Purpose |
|---|---|
| `xunit.v3` | Test framework |
| `Testcontainers.MsSql` | Docker SQL Server container lifecycle |
| `Microsoft.Data.SqlClient` | SQL Server connectivity |
| `Dapper` | Lightweight query execution in tests |

## Environment Detection

`DatabaseFixture` checks for Azure DevOps environment variables at startup:

| Variable | Set by |
|---|---|
| `TF_BUILD` | Azure Pipelines |
| `AGENT_NAME` | Azure Pipelines agent |
| `BUILD_BUILDID` | Azure Pipelines build |

- **Any variable present** → `SqlLocalDbFixture` (LocalDB, no Docker)
- **None present** → `SqlContainerFixture` (Docker container)

## Writing a Test Class

```csharp
public class ProductRepositoryTests : IAsyncLifetime
{
    private readonly DatabaseFixture _fixture = new();

    public async Task InitializeAsync() => await _fixture.InitializeAsync();
    public async Task DisposeAsync()    => await _fixture.DisposeAsync();

    [Fact]
    public async Task AddAsync_ShouldInsertProduct()
    {
        var connection = _fixture.Connection;

        await connection.ExecuteAsync(
            "INSERT INTO Products (Name) VALUES (@Name)",
            new { Name = "Widget" });

        var count = await connection.QuerySingleAsync<int>("SELECT COUNT(*) FROM Products");
        Assert.Equal(1, count);
    }
}
```

## Database Initialization

Populate `DatabaseCreation.cs` with your schema setup logic:

```csharp
public static class DatabaseCreation
{
    public static async Task InitializeDatabase(SqlConnection connection)
    {
        // Option A — run DbRunner programmatically
        // Option B — execute raw SQL via Dapper
        await connection.ExecuteAsync(@"
            CREATE TABLE IF NOT EXISTS Products (
                Id   INT IDENTITY PRIMARY KEY,
                Name NVARCHAR(200) NOT NULL
            );");
    }
}
```

Call it from `DatabaseFixture.InitializeAsync()` after the connection is established.

## Integration with ts-dbrunner

`DatabaseCreation` is designed as the entry point to call `DbRunner` before tests start:

```csharp
// In DatabaseCreation.InitializeDatabase():
var runner = new DbUpgradeRunner(connectionString, logger);
runner.Run(); // applies all embedded SQL scripts in order
```

This ensures the schema matches your migration scripts exactly.

## Local Development Requirements

- Docker Desktop running (for `SqlContainerFixture`)
- SQL Server image pulled automatically on first run: `mcr.microsoft.com/mssql/server:2019-latest`
- Each test run creates an isolated database named `TestDb_{guid}` — runs never interfere

## CI/CD (Azure DevOps)

- Requires SQL Server Developer Edition installed on the agent (provides LocalDB)
- No Docker required
- `SqlLocalDbFixture` creates and drops a uniquely named database per run

## Getting Started

1. Scaffold: `dotnet new ts-repositoryintegrationtests -n MyProject.Repository.Tests`
2. Add a `<ProjectReference>` to your repository project.
3. Populate `DatabaseCreation.cs` with your schema setup (SQL scripts or DbRunner call).
4. Write test classes implementing `IAsyncLifetime` and inject `_fixture.Connection`.
5. Run: `dotnet test`

## Notes

- `DatabaseFixture.Connection` is a live `SqlConnection` valid for the duration of the test class lifecycle.
- Each test run gets a fresh, uniquely named database — you do not need to clean up rows between tests; dropping the database handles it.
- Dapper is included for convenience. You can also use EF Core by passing the connection string from `_fixture.Connection.ConnectionString` to `DbContextOptions`.
- The container startup waits for SQL Server to report readiness before returning the connection — no manual `Task.Delay` needed.
