using System.Text.Json;

namespace TreatySoftware.Templates.WebApi.Middlewares
{
    public class ApiResponseWrapperMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ApiResponseWrapperMiddleware> _logger;

        public ApiResponseWrapperMiddleware(RequestDelegate next, ILogger<ApiResponseWrapperMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            // Skip wrapping for excluded paths
            if (ShouldSkipWrapping(context))
            {
                await _next(context);
                return;
            }

            _logger.LogDebug("ApiResponseWrapper: Processing {Method} {Path}", context.Request.Method, context.Request.Path);

            var originalBodyStream = context.Response.Body;

            using var responseBody = new MemoryStream();
            context.Response.Body = responseBody;

            try
            {
                await _next(context);

                _logger.LogDebug("ApiResponseWrapper: StatusCode={StatusCode}, ContentType={ContentType}, BodyLength={Length}",
                    context.Response.StatusCode,
                    context.Response.ContentType,
                    responseBody.Length);

                // Only wrap successful responses
                if (context.Response.StatusCode >= 200 && context.Response.StatusCode < 300 &&
                    context.Response.ContentType?.Contains("application/json") == true)
                {
                    context.Response.Body.Seek(0, SeekOrigin.Begin);
                    var responseText = await new StreamReader(context.Response.Body).ReadToEndAsync();
                    context.Response.Body.Seek(0, SeekOrigin.Begin);

                    if (!string.IsNullOrEmpty(responseText))
                    {
                        var wrappedResponse = new
                        {
                            Result = JsonSerializer.Deserialize<object>(responseText)
                        };

                        JsonSerializerOptions jsonSerializerOptions = new()
                        {
                            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
                        };
                        var jsonOptions = jsonSerializerOptions;

                        var wrappedJson = JsonSerializer.Serialize(wrappedResponse, jsonOptions);

                        // Clear the response body and write wrapped JSON
                        responseBody.SetLength(0);
                        responseBody.Position = 0;

                        var writer = new StreamWriter(responseBody, leaveOpen: true);
                        await writer.WriteAsync(wrappedJson);
                        await writer.FlushAsync();

                        context.Response.ContentLength = responseBody.Length;
                    }
                }

                context.Response.Body.Seek(0, SeekOrigin.Begin);
                await responseBody.CopyToAsync(originalBodyStream);
            }
            finally
            {
                // Restore original stream so error middleware can write to it
                context.Response.Body = originalBodyStream;
            }
        }

        private bool ShouldSkipWrapping(HttpContext context)
        {
            var path = context.Request.Path.Value?.ToLowerInvariant() ?? string.Empty;

            // Skip Swagger endpoints
            if (path.StartsWith("/swagger"))
            {
                return true;
            }

            // Skip health check endpoints
            if (path == "/" || path == "/api/info")
            {
                return true;
            }

            // Skip any other non-API endpoints you want to exclude
            // Add more exclusions here as needed

            return false;
        }
    }
}
