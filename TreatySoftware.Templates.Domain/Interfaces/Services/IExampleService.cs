using TreatySoftware.Templates.Domain.Dtos.Inputs.Example;
using TreatySoftware.Templates.Domain.Dtos.Results.Example;

namespace TreatySoftware.Templates.Domain.Interfaces.Services;

public interface IExampleService
{
    Task<ExampleResult?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<List<ExampleResult>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<int> CreateAsync(CreateExampleInput input, CancellationToken cancellationToken = default);
}
