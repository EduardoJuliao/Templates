# TreatySoftware MongoDB Repository Template

**Package ID:** `TreatySoftware.Templates.MongoRepository`
**Short name:** `ts-mongorepository`

## Overview

A .NET 8 class library template providing a MongoDB repository layer using the official MongoDB .NET driver. Implements the repository pattern with a `MongoBaseRepository<TEntity>` and uses class maps registered via `IMongoClassMap` for schema-less document configuration. Designed to implement `IBaseRepository<TEntity>` from `ts-domain`.

## Installation

```bash
dotnet new install TreatySoftware.Templates.MongoRepository
```

## Usage

```bash
dotnet new ts-mongorepository -n MyProject.Repository
```

## Project Structure

```
Context/
  MongoDbContext.cs         — MongoDB client + database accessor; registers class maps on startup
Entities/
  ExampleEntity.cs          — Placeholder document entity
Mappings/
  IMongoClassMap.cs         — Interface for class map registrations
  ExampleEntityMapping.cs   — BsonClassMap configuration for ExampleEntity
Repositories/
  MongoBaseRepository.cs    — Abstract generic CRUD repository using IMongoCollection<TEntity>
  ExampleMongoRepository.cs — Minimal concrete subclass example
appsettings.json            — MongoDB connection string placeholder
```

## Dependencies

| Package | Purpose |
|---|---|
| `MongoDB.Driver` | Official MongoDB .NET driver |
| `Microsoft.Extensions.Logging.Abstractions` | `ILogger<T>` |

## MongoBaseRepository Operations

| Method | Description |
|---|---|
| `GetAsync(predicate)` | Returns the first document matching the filter |
| `GetAllAsync(predicate, orderBy, ascending)` | Returns all matching documents, optionally ordered |
| `GetPagedAsync(page, size, ...)` | Returns a paged subset |
| `ExistsAsync(predicate)` | Returns true if any document matches |
| `AddAsync(entity)` | Inserts a document; returns the generated `int Id` |
| `AddRangeAsync(entities)` | Bulk insert |
| `UpdateAsync(entity)` | Replaces the document matching by `Id` |
| `DeleteAsync(entity)` | Deletes the document matching by `Id` |
| `DeleteRangeAsync(predicate)` | Bulk delete by filter |

## Class Maps

MongoDB class maps configure field names and serialization without attributes on entities:

```csharp
public class ProductMapping : IMongoClassMap
{
    public void Register()
    {
        BsonClassMap.RegisterClassMap<ProductEntity>(cm =>
        {
            cm.AutoMap();
            cm.SetIdMember(cm.GetMemberMap(e => e.Id));
            cm.GetMemberMap(e => e.Name).SetElementName("name");
        });
    }
}
```

`MongoDbContext` discovers all `IMongoClassMap` implementations in the assembly and calls `Register()` on startup.

## Registration

```csharp
// Program.cs
builder.Services.AddSingleton<MongoDbContext>(sp =>
    new MongoDbContext(
        configuration.GetConnectionString("MongoDB")!,
        "MyDatabaseName"));

builder.Services.AddScoped<IProductRepository, ProductMongoRepository>();
```

## Integration with ts-domain

`MongoBaseRepository<TEntity>` implements the same contract as `IBaseRepository<TEntity>` from the Domain template:

1. Add a `<ProjectReference>` to the Domain project.
2. Implement the domain interface on your concrete repository:
   ```csharp
   public class ProductRepository : MongoBaseRepository<ProductEntity>, IBaseRepository<ProductEntity>
   ```
3. Register in `Program.cs` and update the `DependencyInjectionExtensions` assembly references in `ts-webapi`.

## Getting Started

1. Scaffold: `dotnet new ts-mongorepository -n MyProject.Repository`
2. Update `appsettings.json` with your MongoDB connection string.
3. Add entity classes and class maps following the `ExampleEntity` / `ExampleEntityMapping` pattern.
4. Create concrete repository classes inheriting from `MongoBaseRepository<TEntity>`.
5. Register `MongoDbContext` and repositories in `Program.cs`.

## Notes

- Class maps must be registered before any MongoDB operations. `MongoDbContext` handles this in its constructor by scanning the assembly.
- MongoDB does not enforce a schema, but class maps allow you to control field naming, serialization, and ID mapping without polluting entities with BSON attributes.
- For multi-database scenarios, create multiple `MongoDbContext` instances with different database names.
