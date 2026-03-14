# Entities

This folder contains a placeholder `ExampleEntity` used only to make the template compile and demonstrate the repository pattern.

**In a real project, entities belong in your Domain project — not here.**

## Integration with ts-domain

When pairing this template with `ts-domain`:

1. Add a project reference from this project to your Domain project
2. Delete `ExampleEntity.cs` and this README from this folder
3. Remove `Entities/` from this project entirely — the Domain project owns all entities
4. Update `AppDbContext` to reference the Domain entities:
   ```csharp
   public DbSet<MyEntity> MyEntities { get; set; }
   ```
5. Update each mapping class in `Mappings/` to reference the Domain entity:
   ```csharp
   public class MyEntityMapping : IEntityTypeConfiguration<MyEntity> { ... }
   ```
6. Update each concrete repository in `Repositories/` to use the Domain entity and implement its matching interface:
   ```csharp
   public class MyRepository : BaseRepository<MyEntity>, IMyRepository { ... }
   ```

## Why keep entities in Domain?

Entities carry business rules and invariants. Keeping them in the Domain project means:
- Domain services, validators, and unit tests all share the same model
- The Repository project is purely an infrastructure concern — it maps and persists, it doesn't define
- Swapping the Repository implementation (e.g., switching to MongoDB) requires no changes to the Domain
