using TreatySoftware.Templates.Domain.Common.Enums;

namespace TreatySoftware.Templates.Domain.Dtos.Results.Example;

public class ExampleResult
{
    public int Id { get; set; }
    public Guid ItemGuid { get; set; }
    public string Name { get; set; } = string.Empty;
    public ExampleStatus Status { get; set; }
    public DateTime? ItemCreatedWhen { get; set; }
}
