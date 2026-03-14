using System.Security.Cryptography;
using System.Text;
using Hangfire.Dashboard;
using Microsoft.AspNetCore.Http;

namespace TreatySoftware.Templates.BackgroundService.Filters;

/// <summary>
/// Production-ready authorization filter for Hangfire Dashboard.
/// Implement this class with your specific security requirements.
/// </summary>
public class HangfireAuthorizationFilter : IDashboardAuthorizationFilter
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<HangfireAuthorizationFilter> _logger;

    public HangfireAuthorizationFilter(
        IConfiguration configuration,
        ILogger<HangfireAuthorizationFilter> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public bool Authorize(DashboardContext context)
    {
        var httpContext = context.GetHttpContext();

        // Strategy 1: IP Whitelist
        if (IsIpWhitelisted(httpContext))
        {
            return true;
        }

        // Strategy 2: Local requests only (development)
        if (IsLocalRequest(httpContext))
        {
            return true;
        }

        // Strategy 3: Check authentication (if using ASP.NET Core Identity)
        if (IsAuthenticated(httpContext))
        {
            return true;
        }

        // Strategy 4: API Key authentication
        if (HasValidApiKey(httpContext))
        {
            return true;
        }

        _logger.LogWarning(
            "Unauthorized access attempt to Hangfire Dashboard from {IpAddress}",
            httpContext.Connection.RemoteIpAddress);

        return false;
    }

    private bool IsIpWhitelisted(HttpContext context)
    {
        var whitelistedIps = _configuration
            .GetSection("Hangfire:Dashboard:WhitelistedIPs")
            .Get<string[]>();

        if (whitelistedIps == null || whitelistedIps.Length == 0)
        {
            return false;
        }

        var remoteIp = context.Connection.RemoteIpAddress?.ToString();
        return whitelistedIps.Contains(remoteIp);
    }

    private bool IsLocalRequest(HttpContext context)
    {
        // Only allow local requests in development
        if (!_configuration.GetValue<bool>("Hangfire:Dashboard:AllowLocalOnly"))
        {
            return false;
        }

        var remoteIp = context.Connection.RemoteIpAddress;
        var localIp = context.Connection.LocalIpAddress;

        // Check for localhost
        if (remoteIp != null && localIp != null)
        {
            return remoteIp.Equals(localIp) ||
                   System.Net.IPAddress.IsLoopback(remoteIp);
        }

        return false;
    }

    private bool IsAuthenticated(HttpContext context)
    {
        // Check if user is authenticated via ASP.NET Core Identity
        var user = context.User;

        if (!user?.Identity?.IsAuthenticated ?? true)
        {
            return false;
        }

        // Optionally check for specific roles or claims
        var requiredRole = _configuration["Hangfire:Dashboard:RequiredRole"];
        if (!string.IsNullOrEmpty(requiredRole) && user != null)
        {
            return user.IsInRole(requiredRole);
        }

        return true;
    }

    private bool HasValidApiKey(HttpContext context)
    {
        var apiKey = _configuration["Hangfire:Dashboard:ApiKey"];

        if (string.IsNullOrEmpty(apiKey))
        {
            return false;
        }

        // Check for API key in header
        if (context.Request.Headers.TryGetValue("X-Hangfire-ApiKey", out var headerApiKey))
        {
            return CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(apiKey),
                Encoding.UTF8.GetBytes(headerApiKey.ToString()));
        }

        // Check for API key in query string
        if (context.Request.Query.TryGetValue("apikey", out var queryApiKey))
        {
            return CryptographicOperations.FixedTimeEquals(
                Encoding.UTF8.GetBytes(apiKey),
                Encoding.UTF8.GetBytes(queryApiKey.ToString()));
        }

        return false;
    }
}

/// <summary>
/// Simple authorization filter that restricts access to local requests only.
/// Use this in development environments.
/// </summary>
public class LocalRequestsOnlyAuthorizationFilter : IDashboardAuthorizationFilter
{
    public bool Authorize(DashboardContext context)
    {
        var httpContext = context.GetHttpContext();
        var remoteIp = httpContext.Connection.RemoteIpAddress;

        // Allow local requests only
        return remoteIp != null && System.Net.IPAddress.IsLoopback(remoteIp);
    }
}
