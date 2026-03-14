namespace TreatySoftware.Templates.WebApi.Extensions;

/// <summary>
/// Extension methods for dependency injection configuration
/// </summary>
public static class DependencyInjectionExtensions
{
    /// <summary>
    /// Registers all repositories and services automatically using reflection.
    /// Scans assemblies to match interfaces with their implementations.
    /// </summary>
    /// <param name="services">The service collection</param>
    /// <param name="logger">Optional logger for registration details</param>
    /// <returns>The service collection for chaining</returns>
    public static IServiceCollection AddApplicationServices(
        this IServiceCollection services,
        ILogger? logger = null)
    {
        RegisterRepositories(services, logger);
        RegisterDomainServices(services, logger);
        return services;
    }

    /// <summary>
    /// Automatically registers all Repository implementations with their corresponding interfaces.
    /// Uses reflection to scan assemblies and match I{Name}Repository interfaces with {Name}Repository implementations.
    /// This eliminates manual registration and ensures new repositories are automatically discovered.
    /// </summary>
    /// <param name="services">The service collection to register repositories with</param>
    /// <param name="logger">Optional logger for registration details</param>
    /// <returns>The service collection for chaining</returns>
    public static IServiceCollection RegisterRepositories(this IServiceCollection services, ILogger? logger = null)
    {
        try
        {
            logger?.LogInformation("Starting automated repository registration");

            // Get the Repository assembly (contains implementations)
            var repositoryAssembly = typeof(object).Assembly;

            // Get the Domain assembly (contains interfaces)
            var domainAssembly = typeof(object).Assembly;

            // Find all repository interfaces (I*Repository in Domain.Interfaces.Repository namespace)
            var repositoryInterfaces = domainAssembly.GetTypes()
                .Where(type => type.IsInterface &&
                       type.Name.StartsWith("I") &&
                       type.Name.EndsWith("Repository") &&
                       type.Namespace != null &&
                       type.Namespace.Contains("Interfaces.Repository"))
                .ToList();

            // Find all repository implementations (*Repository in Repository.Repositories namespace)
            var repositoryImplementations = repositoryAssembly.GetTypes()
                .Where(type => !type.IsInterface &&
                       !type.IsAbstract &&
                       type.Name.EndsWith("Repository") &&
                       type.Namespace != null &&
                       type.Namespace.Contains("Repository.Repositories"))
                .ToList();

            int registrationCount = 0;

            foreach (var interfaceType in repositoryInterfaces)
            {
                // Convert I{Name}Repository to {Name}Repository
                var expectedImplementationName = interfaceType.Name.Substring(1); // Remove 'I' prefix

                // Find matching implementation
                var implementationType = repositoryImplementations
                    .FirstOrDefault(impl => impl.Name == expectedImplementationName);

                if (implementationType != null)
                {
                    // Verify the implementation actually implements the interface
                    if (interfaceType.IsAssignableFrom(implementationType))
                    {
                        services.AddScoped(interfaceType, implementationType);
                        registrationCount++;
                        logger?.LogDebug(
                            "Registered repository: {Interface} -> {Implementation}",
                            interfaceType.Name,
                            implementationType.Name);
                    }
                    else
                    {
                        logger?.LogWarning(
                            "Implementation {Implementation} does not implement {Interface}",
                            implementationType.Name,
                            interfaceType.Name);
                    }
                }
                else
                {
                    logger?.LogWarning(
                        "No implementation found for repository interface: {Interface}",
                        interfaceType.Name);
                }
            }

            logger?.LogInformation(
                "Repository registration complete - {Count} repositories registered",
                registrationCount);
        }
        catch (Exception ex)
        {
            logger?.LogError(ex, "Repository registration failed");
            throw; // Re-throw to prevent application from starting with incomplete registration
        }

        return services;
    }

    /// <summary>
    /// Automatically registers all Service implementations with their corresponding interfaces.
    /// Uses reflection to scan assemblies and match I{Name}Service interfaces with {Name}Service implementations.
    /// </summary>
    /// <param name="services">The service collection to register services with</param>
    /// <param name="logger">Optional logger for registration details</param>
    /// <returns>The service collection for chaining</returns>
    public static IServiceCollection RegisterDomainServices(this IServiceCollection services, ILogger? logger = null)
    {
        try
        {
            logger?.LogInformation("Starting automated domain service registration");

            // Get the Domain assembly (contains both interfaces and implementations)
            var domainAssembly = typeof(object).Assembly;

            // Find all service interfaces (I*Service in Domain.Interfaces.Services namespace)
            var serviceInterfaces = domainAssembly.GetTypes()
                .Where(type => type.IsInterface &&
                       type.Name.StartsWith("I") &&
                       type.Name.EndsWith("Service") &&
                       type.Namespace != null &&
                       type.Namespace.Contains("Interfaces.Services"))
                .ToList();

            // Find all service implementations (*Service in Domain.Services namespace)
            var serviceImplementations = domainAssembly.GetTypes()
                .Where(type => !type.IsInterface &&
                       !type.IsAbstract &&
                       type.Name.EndsWith("Service") &&
                       type.Namespace != null &&
                       type.Namespace.Contains("Domain.Services"))
                .ToList();

            int registrationCount = 0;

            foreach (var interfaceType in serviceInterfaces)
            {
                // Convert I{Name}Service to {Name}Service
                var expectedImplementationName = interfaceType.Name.Substring(1); // Remove 'I' prefix

                // Find matching implementation
                var implementationType = serviceImplementations
                    .FirstOrDefault(impl => impl.Name == expectedImplementationName);

                if (implementationType != null)
                {
                    // Verify the implementation actually implements the interface
                    if (interfaceType.IsAssignableFrom(implementationType))
                    {
                        services.AddScoped(interfaceType, implementationType);
                        registrationCount++;
                        logger?.LogDebug(
                            "Registered service: {Interface} -> {Implementation}",
                            interfaceType.Name,
                            implementationType.Name);
                    }
                    else
                    {
                        logger?.LogWarning(
                            "Implementation {Implementation} does not implement {Interface}",
                            implementationType.Name,
                            interfaceType.Name);
                    }
                }
                else
                {
                    logger?.LogWarning(
                        "No implementation found for service interface: {Interface}",
                        interfaceType.Name);
                }
            }

            logger?.LogInformation(
                "Domain service registration complete - {Count} services registered",
                registrationCount);
        }
        catch (Exception ex)
        {
            logger?.LogError(ex, "Domain service registration failed");
            throw; // Re-throw to prevent application from starting with incomplete registration
        }

        return services;
    }

    /// <summary>
    /// Registers repositories manually (for services that don't follow the naming convention).
    /// Use this for special cases that can't be auto-registered.
    /// </summary>
    /// <param name="services">The service collection</param>
    /// <returns>The service collection for chaining</returns>
    public static IServiceCollection AddCustomRepositories(this IServiceCollection services)
    {
        // Add any custom repositories that don't follow the I{Name}Repository pattern here
        // Example:
        // services.AddScoped<ISpecialRepository, CustomRepositoryImplementation>();

        return services;
    }

    /// <summary>
    /// Registers domain services manually (for services that don't follow the naming convention).
    /// Use this for special cases that can't be auto-registered.
    /// </summary>
    /// <param name="services">The service collection</param>
    /// <returns>The service collection for chaining</returns>
    public static IServiceCollection AddCustomServices(this IServiceCollection services)
    {
        // Add any custom services that don't follow the I{Name}Service pattern here
        // Example:
        // services.AddScoped<ISpecialService, CustomServiceImplementation>();

        return services;
    }
}
