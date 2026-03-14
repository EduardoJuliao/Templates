using System.Reflection;
using Microsoft.EntityFrameworkCore;
using TreatySoftware.Templates.EntityFrameworkRepository.Entities;

namespace TreatySoftware.Templates.EntityFrameworkRepository.Context;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<ExampleEntity> Examples { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Automatically applies all IEntityTypeConfiguration<T> classes found in this assembly.
        // Each entity has its own mapping class in the Mappings/ folder — no manual registration needed.
        modelBuilder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());

        base.OnModelCreating(modelBuilder);
    }
}
