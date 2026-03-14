using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace TreatySoftware.Templates.WebApi.Swagger
{
    /// <summary>
    /// Adds custom headers to all Swagger operations.
    /// </summary>
    public class CustomHeaderOperationFilter : IOperationFilter
    {
        public void Apply(OpenApiOperation operation, OperationFilterContext context)
        {
            operation.Parameters ??= new List<OpenApiParameter>();

            // Add Accept-Language header for localization
            operation.Parameters.Add(new OpenApiParameter
            {
                Name = "app-culture",
                In = ParameterLocation.Header,
                Description = "Language preference (e.g., en-GB, pt-BR)",
                Required = false,
                Schema = new OpenApiSchema
                {
                    Type = "string",
                    Default = new Microsoft.OpenApi.Any.OpenApiString("en-GB")
                }
            });
        }
    }
}
