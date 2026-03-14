using System.Reflection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace TreatySoftware.Templates.WebApi.Swagger;

/// <summary>
/// Adds the JWT Bearer security requirement to any Swagger operation
/// that has an [Authorize] attribute, and suppresses it for [AllowAnonymous] operations.
/// </summary>
public class AuthorizeCheckOperationFilter : IOperationFilter
{
    public void Apply(OpenApiOperation operation, OperationFilterContext context)
    {
        var hasAllowAnonymous =
            context.MethodInfo.GetCustomAttributes<AllowAnonymousAttribute>(true).Any() ||
            context.MethodInfo.DeclaringType!.GetCustomAttributes<AllowAnonymousAttribute>(true).Any();

        if (hasAllowAnonymous) return;

        var hasAuthorize =
            context.MethodInfo.GetCustomAttributes<AuthorizeAttribute>(true).Any() ||
            context.MethodInfo.DeclaringType!.GetCustomAttributes<AuthorizeAttribute>(true).Any();

        if (!hasAuthorize) return;

        operation.Responses.TryAdd("401", new OpenApiResponse { Description = "Unauthorized" });
        operation.Responses.TryAdd("403", new OpenApiResponse { Description = "Forbidden" });

        operation.Security =
        [
            new OpenApiSecurityRequirement
            {
                [new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference
                    {
                        Type = ReferenceType.SecurityScheme,
                        Id = "Bearer"
                    }
                }] = []
            }
        ];
    }
}
