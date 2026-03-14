using System.ComponentModel.DataAnnotations;
using Microsoft.Data.SqlClient;
using Microsoft.IdentityModel.Tokens;

public class ExceptionHandlingMiddleware(
    RequestDelegate next,
    ILogger<ExceptionHandlingMiddleware> logger,
    IWebHostEnvironment env)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex) when (ex is TaskCanceledException or OperationCanceledException)
        {
            // Client disconnected — expected, not an error
            logger.LogInformation("Request was cancelled by the client.");
            await HandleExceptionAsync(context, ex);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An unexpected error occurred.");
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        // If the response has already started streaming we cannot change headers or status code
        if (context.Response.HasStarted)
        {
            logger.LogWarning("Cannot write error response; the response has already started.");
            return;
        }

        context.Response.ContentType = "application/json";

        var actualException = exception;
        var errorMessage = exception.Message;

        context.Response.StatusCode = actualException switch
        {
            // 400 Bad Request - Malformed or invalid client input
            BadHttpRequestException => StatusCodes.Status400BadRequest,    // ASP.NET Core: unparseable HTTP request
            ArgumentNullException => StatusCodes.Status400BadRequest,
            ArgumentOutOfRangeException => StatusCodes.Status400BadRequest,
            ArgumentException => StatusCodes.Status400BadRequest,
            FormatException => StatusCodes.Status400BadRequest,
            InvalidDataException => StatusCodes.Status400BadRequest,
            OverflowException => StatusCodes.Status400BadRequest,
            NotSupportedException => StatusCodes.Status400BadRequest,

            // 401 Unauthorized - Authentication required or token invalid
            // Derived types must appear before their base type
            SecurityTokenExpiredException => StatusCodes.Status401Unauthorized,
            SecurityTokenInvalidSignatureException => StatusCodes.Status401Unauthorized,
            SecurityTokenException => StatusCodes.Status401Unauthorized,
            UnauthorizedAccessException => StatusCodes.Status401Unauthorized,

            // 403 Forbidden - Authenticated but not permitted
            // Throw a custom ForbiddenException in your services and map it here

            // 404 Not Found - Resource not found
            KeyNotFoundException => StatusCodes.Status404NotFound,
            FileNotFoundException => StatusCodes.Status404NotFound,
            DirectoryNotFoundException => StatusCodes.Status404NotFound,

            // 408 Request Timeout - Operation timed out
            TimeoutException => StatusCodes.Status408RequestTimeout,

            // 409 Conflict - Conflicting resource state
            InvalidOperationException => StatusCodes.Status409Conflict,

            // 422 Unprocessable Entity - Well-formed request but semantic validation failed
            ValidationException => StatusCodes.Status422UnprocessableEntity,

            // 499 Client Closed Request - Client disconnected (nginx convention)
            TaskCanceledException => StatusCodes.Status499ClientClosedRequest,
            OperationCanceledException => StatusCodes.Status499ClientClosedRequest,

            // 501 Not Implemented - Feature not yet available
            NotImplementedException => StatusCodes.Status501NotImplemented,

            // 502 Bad Gateway - Upstream/external service failure
            HttpRequestException => StatusCodes.Status502BadGateway,

            // 500 Internal Server Error - Server-side errors
            SqlException => StatusCodes.Status500InternalServerError,
            IOException => StatusCodes.Status500InternalServerError,
            NullReferenceException => StatusCodes.Status500InternalServerError,
            _ => StatusCodes.Status500InternalServerError,
        };

        var response = new
        {
            errorMessage,
            originalErrorMessage = actualException.Message,
            innerException = env.IsProduction() ? null : actualException.InnerException
        };

        var jsonOptions = new System.Text.Json.JsonSerializerOptions
        {
            PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase
        };

        await context.Response.WriteAsJsonAsync(response, jsonOptions);
    }
}
