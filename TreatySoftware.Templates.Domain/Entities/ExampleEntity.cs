using TreatySoftware.Templates.Domain.Common.Enums;

namespace TreatySoftware.Templates.Domain.Entities;

public class ExampleEntity
{
    public int Id { get; set; }
    public Guid ItemGuid { get; set; }
    public string Name { get; set; } = string.Empty;
    public ExampleStatus Status { get; set; }

    public int? ItemCreatedBy { get; set; }
    public DateTime? ItemCreatedWhen { get; set; }
    public int? ItemModifiedBy { get; set; }
    public DateTime? ItemModifiedWhen { get; set; }

    public ExampleEntity()
    {
        ItemGuid = Guid.NewGuid();
    }
}
