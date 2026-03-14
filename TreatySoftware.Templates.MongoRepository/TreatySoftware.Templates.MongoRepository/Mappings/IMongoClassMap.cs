namespace TreatySoftware.Templates.MongoRepository.Mappings;

/// <summary>
/// Marker interface for MongoDB class map registrations.
/// One implementation per entity, placed in the Mappings/ folder.
///
/// MongoDbContext discovers and registers all implementations automatically
/// via assembly scanning — no manual wiring needed.
/// This mirrors EF Core's IEntityTypeConfiguration&lt;T&gt; / ApplyConfigurationsFromAssembly pattern.
/// </summary>
public interface IMongoClassMap
{
    /// <summary>The entity type this map configures. Used to guard against double-registration.</summary>
    Type EntityType { get; }

    void Register();
}
