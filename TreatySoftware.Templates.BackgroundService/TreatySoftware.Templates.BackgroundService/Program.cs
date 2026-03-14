using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Hangfire;
using Hangfire.Console;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Serilog;
using TreatySoftware.LogManager;
using TreatySoftware.Templates.BackgroundService.Extensions;
using TreatySoftware.Templates.BackgroundService.Filters;
using TreatySoftware.Templates.BackgroundService.Middlewares;
using TreatySoftware.Templates.BackgroundService.Pages;

var builder = WebApplication.CreateBuilder(args);

// Configure logging with TreatyLogger
builder.Services.AddLogging(loggingBuilder =>
{
    loggingBuilder.ClearProviders();
    loggingBuilder.AddSerilog(
        new TreatyLogger(builder.Configuration)
            .WithConsole()
            .WithFile()
            .WithSeq()
            .WithApplicationNameEnrichment()
            .WithOctopusDeploymentEnrichment()
            .WithEnvironmentEnrichment(Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Unknown")
            .WithVersionEnrichment(typeof(Program))
            .WithSeqApiKeyEnrichment()
            .CreateLogger());
});

builder.Services.AddSingleton<ITreatyMetrics>(sp =>
    new CompositeTreatyMetrics(
        new DatadogMetrics(sp.GetRequiredService<IConfiguration>())
    ));

// Add Windows Service and systemd support for cross-platform service hosting
builder.Host.UseWindowsService(options =>
{
    options.ServiceName = "HangfireWorkerService";
});

builder.Host.UseSystemd();

var hangfireSection = builder.Configuration.GetSection("Hangfire");

// Configure Hangfire with in-memory storage and Hangfire.Console
builder.Services.AddHangfire(config => config
    .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
    .UseSimpleAssemblyNameTypeSerializer()
    .UseRecommendedSerializerSettings()
    .UseInMemoryStorage()
    .UseConsole());

// Add Hangfire server
builder.Services.AddHangfireServer(options =>
{
    var workerCount = hangfireSection.GetValue<int?>("WorkerCount");
    if (workerCount.HasValue)
        options.WorkerCount = workerCount.Value;

    var serverName = hangfireSection.GetValue<string?>("ServerName");
    options.ServerName = string.IsNullOrWhiteSpace(serverName)
        ? $"{Environment.MachineName}:{Guid.NewGuid()}"
        : serverName;

    var queues = hangfireSection.GetSection("Queues").Get<string[]>();
    if (queues?.Length > 0)
        options.Queues = queues;
});

// Add health checks (optional but recommended)
builder.Services.AddHealthChecks();

// Cookie authentication for the Hangfire Dashboard login page
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.LoginPath = "/hangfire-login";
        options.ExpireTimeSpan = TimeSpan.FromHours(8);
        options.SlidingExpiration = true;
    });

builder.Services.AddAuthorization();
builder.Services.AddSingleton<HangfireAuthorizationFilter>();

var app = builder.Build();

var dashboardSection = hangfireSection.GetSection("Dashboard");
var dashboardPath = dashboardSection["Path"] ?? "/hangfire";

app.UseAuthentication();
app.UseAuthorization();

// Inject logout button into Hangfire Dashboard HTML responses.
app.UseMiddleware<HangfireDashboardInjectionMiddleware>(dashboardPath, "/hangfire-logout");

// Redirect all unauthenticated requests to the Hangfire login page.
app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments(dashboardPath) &&
        !(context.User.Identity?.IsAuthenticated ?? false))
    {
        context.Response.Redirect("/hangfire-login");
        return;
    }

    await next();
});

// Configure Hangfire Dashboard
app.MapHangfireDashboard(dashboardPath, new DashboardOptions
{
    Authorization = new[] { app.Services.GetRequiredService<HangfireAuthorizationFilter>() },
    DashboardTitle = dashboardSection["Title"] ?? "Background Jobs Dashboard",
    StatsPollingInterval = 2000,
    DisplayStorageConnectionString = false
});

// Map health check endpoint
app.MapHealthChecks("/health");

// --- Hangfire Dashboard login / logout ---

app.MapGet("/hangfire-login", () =>
    Results.Content(HangfireLoginPage.GetHtml(), "text/html"))
    .AllowAnonymous();

app.MapPost("/hangfire-login", async (HttpContext ctx, IConfiguration config) =>
{
    var form = await ctx.Request.ReadFormAsync();
    var username = form["username"].ToString();
    var password = form["password"].ToString();

    var configUsername = config["Hangfire:Dashboard:Username"];
    var configPassword = config["Hangfire:Dashboard:Password"];

    if (!string.IsNullOrEmpty(configUsername) &&
        !string.IsNullOrEmpty(configPassword) &&
        username == configUsername &&
        CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(password),
            Encoding.UTF8.GetBytes(configPassword)))
    {
        var claims = new[] { new Claim(ClaimTypes.Name, username) };
        var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
        await ctx.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(identity));
        return Results.Redirect(dashboardPath);
    }

    return Results.Content(HangfireLoginPage.GetHtml("Invalid username or password."), "text/html");
}).AllowAnonymous();

app.MapGet("/hangfire-logout", async (HttpContext ctx) =>
{
    await ctx.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
    return Results.Redirect("/hangfire-login");
}).AllowAnonymous();

// -----------------------------------------

//#if (addExamples)
// Schedule example jobs after app starts
app.Lifetime.ApplicationStarted.Register(() =>
{
    var logger = app.Services.GetRequiredService<ILogger<Program>>();

    HangfireJobScheduler.ScheduleExampleJobs(logger);

    logger.LogInformation("Hangfire jobs scheduled successfully");
    logger.LogInformation("Hangfire Dashboard available at: {DashboardUrl}", app.Configuration["Urls"] + dashboardPath);
});
//#endif

app.Run();
