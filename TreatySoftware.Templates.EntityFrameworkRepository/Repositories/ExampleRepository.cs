using Microsoft.Extensions.Logging;
using TreatySoftware.Templates.EntityFrameworkRepository.Context;
using TreatySoftware.Templates.EntityFrameworkRepository.Entities;

namespace TreatySoftware.Templates.EntityFrameworkRepository.Repositories;

/// <summary>
/// Concrete repository for ExampleEntity.
///
/// When pairing with the ts-domain template:
///   1. Add a project reference to your Domain project
///   2. Declare the interface on the class:
///        public class ExampleRepository : BaseRepository&lt;ExampleEntity&gt;, IExampleRepository
///   3. Replace ExampleEntity with the entity from your Domain project and remove Entities/ExampleEntity.cs
/// </summary>
public class ExampleRepository : BaseRepository<ExampleEntity>
{
    public ExampleRepository(AppDbContext context, ILogger<ExampleRepository> logger)
        : base(context, logger)
    {
    }
}
