namespace TreatySoftware.Templates.EntityFrameworkRepository.Entities;

/// <summary>
/// Placeholder entity used to demonstrate the repository pattern within this template.
/// In a real project replace this with entities from your Domain project and remove this file.
/// </summary>
public class ExampleEntity
{
    public int Id { get; set; }
    public Guid ItemGuid { get; set; }
    public string Name { get; set; } = string.Empty;

    public int? ItemCreatedBy { get; set; }
    public DateTime? ItemCreatedWhen { get; set; }
    public int? ItemModifiedBy { get; set; }
    public DateTime? ItemModifiedWhen { get; set; }

    public ExampleEntity()
    {
        ItemGuid = Guid.NewGuid();
    }
}
