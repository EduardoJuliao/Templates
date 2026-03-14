using System.ComponentModel.DataAnnotations;

namespace TreatySoftware.Templates.Domain.Dtos.Inputs.Example;

public class CreateExampleInput
{
    [Required]
    public string Name { get; set; } = string.Empty;

    public int CreatedByUserId { get; set; }
}
