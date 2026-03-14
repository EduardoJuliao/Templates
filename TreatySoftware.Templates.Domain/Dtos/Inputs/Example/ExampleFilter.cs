using TreatySoftware.Templates.Domain.Common.Enums;

namespace TreatySoftware.Templates.Domain.Dtos.Inputs.Example;

public class ExampleFilter
{
    public string? Name { get; set; }
    public ExampleStatus? Status { get; set; }
    public DateTime? CreatedFrom { get; set; }
    public DateTime? CreatedTo { get; set; }

    /// <summary>
    /// Returns true if at least one filter property has been set.
    /// </summary>
    public bool HasAnyFilter()
        => Name != null
        || Status != null
        || CreatedFrom != null
        || CreatedTo != null;
}
