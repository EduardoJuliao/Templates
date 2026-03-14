using Microsoft.Extensions.Configuration;
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Conventions;
using MongoDB.Driver;
using TreatySoftware.Templates.MongoRepository.Mappings;

namespace TreatySoftware.Templates.MongoRepository.Context;

public class MongoDbContext
{
    private static bool _mappingsRegistered;
    private static readonly object _lock = new();

    private readonly IMongoDatabase _database;

    public MongoDbContext(IConfiguration configuration)
    {
        RegisterMappings();

        var settings = configuration.GetSection(MongoDbSettings.SectionName).Get<MongoDbSettings>()
            ?? throw new InvalidOperationException($"Missing '{MongoDbSettings.SectionName}' configuration section.");

        var client = new MongoClient(settings.ConnectionString);
        _database = client.GetDatabase(settings.DatabaseName);
    }

    public IMongoCollection<TEntity> GetCollection<TEntity>(string name)
        => _database.GetCollection<TEntity>(name);

    /// <summary>
    /// Registers global conventions and all <see cref="IMongoClassMap"/> implementations
    /// found in the current assembly — mirrors EF's ApplyConfigurationsFromAssembly.
    /// Runs once per process (thread-safe).
    /// </summary>
    private static void RegisterMappings()
    {
        if (_mappingsRegistered) return;

        lock (_lock)
        {
            if (_mappingsRegistered) return;

            RegisterConventions();
            ApplyClassMapsFromAssembly();

            _mappingsRegistered = true;
        }
    }

    private static void RegisterConventions()
    {
        var pack = new ConventionPack
        {
            new IgnoreExtraElementsConvention(true),
            new EnumRepresentationConvention(BsonType.String),
            new CamelCaseElementNameConvention()
        };

        ConventionRegistry.Register("TreatySoftwareConventions", pack, _ => true);
    }

    private static void ApplyClassMapsFromAssembly()
    {
        var assembly = typeof(MongoDbContext).Assembly;
        var mapType = typeof(IMongoClassMap);

        var mapInstances = assembly.GetTypes()
            .Where(t => t is { IsAbstract: false, IsInterface: false } && mapType.IsAssignableFrom(t))
            .Select(Activator.CreateInstance)
            .Cast<IMongoClassMap>();

        foreach (var map in mapInstances)
            map.Register();
    }
}

public sealed class MongoDbSettings
{
    public const string SectionName = "MongoDb";

    public string ConnectionString { get; init; } = "mongodb://localhost:27017";
    public string DatabaseName { get; init; } = "TreatySoftwareDb";
}
