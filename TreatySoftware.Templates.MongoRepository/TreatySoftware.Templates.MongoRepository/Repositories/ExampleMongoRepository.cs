using Microsoft.Extensions.Logging;
using TreatySoftware.Templates.MongoRepository.Context;
using TreatySoftware.Templates.MongoRepository.Entities;

namespace TreatySoftware.Templates.MongoRepository.Repositories;

public class ExampleMongoRepository : MongoBaseRepository<ExampleEntity>
{
    public ExampleMongoRepository(MongoDbContext context, ILogger<ExampleMongoRepository> logger)
        : base(context, "examples", logger)
    {
    }
}
