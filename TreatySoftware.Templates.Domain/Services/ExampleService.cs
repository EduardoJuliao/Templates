using Microsoft.Extensions.Logging;
using TreatySoftware.Templates.Domain.Common.Enums;
using TreatySoftware.Templates.Domain.Common.Exceptions;
using TreatySoftware.Templates.Domain.Dtos.Inputs.Example;
using TreatySoftware.Templates.Domain.Dtos.Results.Example;
using TreatySoftware.Templates.Domain.Entities;
using TreatySoftware.Templates.Domain.Interfaces.Auth;
using TreatySoftware.Templates.Domain.Interfaces.Repository;
using TreatySoftware.Templates.Domain.Interfaces.Services;

namespace TreatySoftware.Templates.Domain.Services;

public class ExampleService : IExampleService
{
    private const string ExampleNotFound = "Domain-Errors:Example_NotFound";
    private const string ExampleNameRequired = "Domain-Errors:Example_NameRequired";

    private readonly ILogger<ExampleService> _logger;
    private readonly IBaseRepository<ExampleEntity> _repository;
    private readonly ICurrentUser _currentUser;

    public ExampleService(
        ILogger<ExampleService> logger,
        IBaseRepository<ExampleEntity> repository,
        ICurrentUser currentUser)
    {
        ArgumentNullException.ThrowIfNull(logger);
        ArgumentNullException.ThrowIfNull(repository);
        ArgumentNullException.ThrowIfNull(currentUser);

        _logger = logger;
        _repository = repository;
        _currentUser = currentUser;
    }

    public async Task<ExampleResult?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        _logger.LogInformation("Retrieving example with Id {ExampleId}", id);

        var entity = await _repository.GetAsync(e => e.Id == id, cancellationToken);

        if (entity is null)
        {
            _logger.LogWarning("Example with Id {ExampleId} was not found", id);
            return null;
        }

        return MapToResult(entity);
    }

    public async Task<List<ExampleResult>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        _logger.LogInformation("Retrieving all examples");

        var entities = await _repository.GetAllAsync(cancellationToken: cancellationToken);

        return entities.Select(MapToResult).ToList();
    }

    public async Task<int> CreateAsync(CreateExampleInput input, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(input);

        if (string.IsNullOrWhiteSpace(input.Name))
            throw new DomainException(ExampleNameRequired, "Example name is required.");

        _logger.LogInformation(
            "Creating example with Name {ExampleName} by user {UserId}",
            input.Name,
            _currentUser.Id);

        var entity = new ExampleEntity
        {
            Name = input.Name,
            Status = ExampleStatus.Active,
            ItemCreatedBy = input.CreatedByUserId,
            ItemCreatedWhen = DateTime.UtcNow
        };

        var newId = await _repository.AddAsync(entity, cancellationToken);

        _logger.LogInformation("Example created with Id {ExampleId}", newId);

        return newId;
    }

    private static ExampleResult MapToResult(ExampleEntity entity) => new()
    {
        Id = entity.Id,
        ItemGuid = entity.ItemGuid,
        Name = entity.Name,
        Status = entity.Status,
        ItemCreatedWhen = entity.ItemCreatedWhen
    };
}
