using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TreatySoftware.Templates.EntityFrameworkRepository.Entities;

namespace TreatySoftware.Templates.EntityFrameworkRepository.Mappings;

/// <summary>
/// EF Core mapping configuration for ExampleEntity.
/// One class per entity — AppDbContext picks these up automatically via
/// ApplyConfigurationsFromAssembly, so no manual registration is needed.
///
/// When integrating with ts-domain, replace ExampleEntity with your Domain entity
/// and configure the table/column mappings to match your schema.
/// </summary>
public class ExampleEntityMapping : IEntityTypeConfiguration<ExampleEntity>
{
    public void Configure(EntityTypeBuilder<ExampleEntity> builder)
    {
        builder.ToTable("Examples");

        builder.HasKey(e => e.Id);

        builder.Property(e => e.Id)
            .ValueGeneratedOnAdd();

        builder.Property(e => e.ItemGuid)
            .IsRequired();

        builder.Property(e => e.Name)
            .IsRequired()
            .HasMaxLength(256);

        builder.Property(e => e.ItemCreatedBy);
        builder.Property(e => e.ItemCreatedWhen);
        builder.Property(e => e.ItemModifiedBy);
        builder.Property(e => e.ItemModifiedWhen);
    }
}
