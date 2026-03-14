# TreatySoftware Entity Framework Repository Template

**Package ID:** `TreatySoftware.Templates.EntityFrameworkRepository`
**Short name:** `ts-efrepository`

## Overview

A .NET 8 class library template providing a complete, generic EF Core repository layer. Implements the repository pattern with a `BaseRepository<TEntity>` covering read, write, aggregation, and projection operations. Designed to implement `IBaseRepository<TEntity>` from `ts-domain` without being coupled to it.

## Installation

```bash
dotnet new install TreatySoftware.Templates.EntityFrameworkRepository
```

## Usage

```bash
dotnet new ts-efrepository -n MyProject.Repository
dotnet new ts-efrepository -n MyProject.Repository --addExamples true
```

## Template Parameters

| Parameter | Type | Default | Description |
|---|---|---|---|
| `--addExamples` | bool | `false` | Includes `ExampleEntity.cs`, `ExampleEntityMapping.cs`, and `ExampleRepository.cs` as reference implementations |

## Project Structure

```
Context/
  AppDbContext.cs         — DbContext with auto-discovery of IEntityTypeConfiguration<T> classes
  README.md               — Usage notes
Repositories/
  BaseRepository.cs       — Abstract generic CRUD + aggregation + projection base class
  ExampleRepository.cs    — Minimal concrete subclass example (--addExamples)
Entities/
  ExampleEntity.cs        — Placeholder entity with id, guid, name, and audit columns (--addExamples)
Mappings/
  ExampleEntityMapping.cs — IEntityTypeConfiguration<ExampleEntity> example (--addExamples)
```

## Dependencies

| Package | Purpose |
|---|---|
| `Microsoft.EntityFrameworkCore` | ORM core |
| `Microsoft.EntityFrameworkCore.SqlServer` | SQL Server provider |
| `Microsoft.Extensions.Logging.Abstractions` | `ILogger<T>` |

## BaseRepository Operations

| Category | Methods |
|---|---|
| **Read** | `GetAsync`, `GetAllAsync`, `GetPagedAsync`, `ExistsAsync`, `GetProjectedAsync<TResult>` |
| **Aggregation** | `CountAsync`, `SumAsync`, `AverageAsync` |
| **Create** | `AddAsync` (returns generated `int Id`), `AddRangeAsync` |
| **Update** | `UpdateAsync`, `UpdateRangeAsync` |
| **Delete** | `DeleteAsync`, `DeleteRangeAsync` |

All read operations use `AsNoTracking()`. All write operations call `SaveChangesAsync`.

## Creating a Repository

1. Create an entity class under `Entities/`.
2. Create a mapping class implementing `IEntityTypeConfiguration<TEntity>` under `Mappings/` — it is auto-discovered by `AppDbContext`.
3. Create a repository class inheriting from `BaseRepository<TEntity>`:
   ```csharp
   public class ProductRepository : BaseRepository<ProductEntity>
   {
       public ProductRepository(AppDbContext context, ILogger<ProductRepository> logger)
           : base(context, logger) { }
   }
   ```
4. Register in `Program.cs`:
   ```csharp
   services.AddScoped<IProductRepository, ProductRepository>();
   ```

## Integration with ts-domain

`IBaseRepository<TEntity>` in the Domain template matches the signature of `BaseRepository<TEntity>` in this template:

1. Add `<ProjectReference>` to the Domain project from this library.
2. Implement the domain interface in your concrete repository:
   ```csharp
   public class UserRepository : BaseRepository<UserEntity>, IBaseRepository<UserEntity>
   ```
3. The `DependencyInjectionExtensions.RegisterRepositories()` in `ts-webapi` will auto-discover the pairing by naming convention if the assemblies are provided correctly.

## Getting Started

1. Scaffold: `dotnet new ts-efrepository -n MyProject.Repository --addExamples true`
2. Add a `<ProjectReference>` to your Domain project.
3. Register `AppDbContext` in the WebApi `Program.cs`:
   ```csharp
   builder.Services.AddDbContext<AppDbContext>(options =>
       options.UseSqlServer(connectionString));
   ```
4. Add a migration (if using EF migrations): `dotnet ef migrations add InitialCreate`
5. Or use `ts-dbrunner` to apply SQL scripts directly.

## Notes

- Entity type configurations in `Mappings/` are discovered automatically via `ApplyConfigurationsFromAssembly`. No manual `DbSet` declarations are needed in `AppDbContext`.
- `GetProjectedAsync<TResult>` uses `Select` to fetch only the required columns — use this for list views to avoid loading full entity graphs.
- `AddAsync` uses reflection to read the `Id` property of the saved entity for the return value. Ensure your entity has a public `int Id` property.
