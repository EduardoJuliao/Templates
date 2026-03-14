using System.IO.Compression;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;
using TreatySoftware.LogManager;
using TreatySoftware.Templates.WebApi.Extensions;
using TreatySoftware.Templates.WebApi.Middlewares;
using TreatySoftware.Templates.WebApi.Services;
using TreatySoftware.Templates.WebApi.Swagger;

var builder = WebApplication.CreateBuilder(args);


// Configure logging first so we can use it for DI registration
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

builder.AddServiceDefaults();

// Add DbContext
//builder.Services.AddDbContext<DbContext>((serviceProvider, options) =>
//{
//    options.UseSqlServer(builder.Configuration.GetConnectionString("#Project_Name#-ConnectionString"));
//    options.EnableSensitiveDataLogging(builder.Environment.IsDevelopment());
//    options.EnableDetailedErrors(builder.Environment.IsDevelopment());
//    options.LogTo(Console.WriteLine, LogLevel.Trace);
//});

// Add services to the container.

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    });

builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});

builder.Services.Configure<BrotliCompressionProviderOptions>(options =>
{
    options.Level = CompressionLevel.Optimal;
});

// In-process memory cache (used by CountryService to cache the full country list)
builder.Services.AddMemoryCache();

// JWT authentication
var jwtSection = builder.Configuration.GetSection("Jwt");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtSection["Issuer"],
            ValidateAudience = true,
            ValidAudience = jwtSection["Audience"],
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSection["Secret"]!)),
            ClockSkew = TimeSpan.Zero,
            NameClaimType = System.Security.Claims.ClaimTypes.Name
        };

        options.Events = new JwtBearerEvents
        {
            OnAuthenticationFailed = context =>
            {
                var logger = context.HttpContext.RequestServices
                    .GetRequiredService<ILogger<Program>>();
                logger.LogWarning(context.Exception,
                    "JWT authentication failed: {Message}", context.Exception.Message);
                return Task.CompletedTask;
            },
            OnTokenValidated = context =>
            {
                var logger = context.HttpContext.RequestServices
                    .GetRequiredService<ILogger<Program>>();
                logger.LogDebug("JWT token validated for {Name}",
                    context.Principal?.Identity?.Name);
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IPasswordResetService, PasswordResetService>();
builder.Services.AddScoped<ITwoFactorService, TwoFactorService>();

// Auto-register all repositories and services using reflection
builder.Services.RegisterRepositories();
builder.Services.RegisterDomainServices();

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Version = "v1",
        Title = "#Project_Name# API",
        Description = "API for managing #Project_Name#",
        Contact = new Microsoft.OpenApi.Models.OpenApiContact
        {
            Name = "#Project_Name# Support",
            Email = "support@treatysoftware.com"
        }
    });

    // Enable XML comments
    var xmlFilename = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
    var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFilename);
    options.IncludeXmlComments(xmlPath);

    // Add custom header support
    options.OperationFilter<CustomHeaderOperationFilter>();

    // JWT security definition — shows the Authorize button in Swagger UI
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT access token. Do **not** include the 'Bearer ' prefix — Swagger adds it automatically."
    });

    // Only applies the lock icon to endpoints decorated with [Authorize]
    options.OperationFilter<AuthorizeCheckOperationFilter>();
});

// If using Json Localizer from the template
//builder.Services.AddSingleton<IJsonLocalizer>(x =>
//{
//    return new JsonLocalizer(x.GetRequiredService<ILogger<JsonLocalizer>>(), false, new Dictionary<Type, string>
//    {
//        { typeof(JsonLocalizer), "Resources" }
//    }, false);
//});

var app = builder.Build();

app.MapDefaultEndpoints();

app.UseResponseCompression();

// Configure the HTTP request pipeline.
// Enable Swagger for Development and Staging (QA) environments
if (!app.Environment.IsProduction())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.UseMiddleware<LocalizationMiddleware>();
app.UseMiddleware<ExceptionHandlingMiddleware>();
app.UseMiddleware<ApiResponseWrapperMiddleware>();

app.MapControllers();

// Health check endpoint
app.MapGet("/", () => Results.Ok(new
{
    status = "Running",
    timestamp = DateTime.UtcNow,
    application = "#Project_Name# API",
    version = "1.0"
}))
.WithName("HealthCheck")
.WithTags("Health")
.Produces<object>(StatusCodes.Status200OK);

// Environment info endpoint - useful for troubleshooting
app.MapGet("/api/info", (IWebHostEnvironment env) => Results.Ok(new
{
    environment = env.EnvironmentName,
    applicationName = env.ApplicationName,
    contentRootPath = env.ContentRootPath,
    isDevelopment = env.IsDevelopment(),
    isStaging = env.IsStaging(),
    isProduction = env.IsProduction()
}))
.WithName("EnvironmentInfo")
.WithTags("Info")
.Produces<object>(StatusCodes.Status200OK);

app.Run();
