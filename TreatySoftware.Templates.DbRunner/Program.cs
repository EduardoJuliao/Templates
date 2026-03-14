using System.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Serilog.Extensions.Logging;
using TreatySoftware.LogManager;
using TreatySoftware.Templates.DbRunner;

// Get the environment name from environment variable (defaults to "Development" if not set)
var environmentName = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Development";
const string ConnectionStringKey = "DbRunnerConnectionString";

IConfiguration configuration = new ConfigurationBuilder()
    .AddJsonFile("appsettings.json", optional: false, reloadOnChange: true)
    .AddJsonFile($"appsettings.{environmentName}.json", optional: true, reloadOnChange: true)
    .AddEnvironmentVariables()
    .Build();

var logger = new TreatyLogger(configuration)
        .WithConsole()
        .WithFile()
        .WithSeq()
        .WithApplicationNameEnrichment()
        .WithOctopusDeploymentEnrichment()
        .WithEnvironmentEnrichment(Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Unknown")
        .WithVersionEnrichment(typeof(Program))
        .WithSeqApiKeyEnrichment()
        .CreateLogger();

ILogger _logger = new SerilogLoggerFactory(logger)
    .CreateLogger<Program>();

try
{
    var connectionString = args.FirstOrDefault() ?? configuration.GetConnectionString(ConnectionStringKey)!;

    var upgradeRunner = new DbUpgradeRunner(_logger, connectionString);
    upgradeRunner.UpgradeDatabase(args);

    if (Debugger.IsAttached)
    {
        _logger.LogDebug("Upgrade complete. Press any key to continue...");
        Console.ReadKey();
    }

    return 0; // octopus success code
}
catch (Exception ex)
{
    // log and exit
    _logger.LogCritical(ex, "There was a problem trying to run the database scripts: {0}", ex);

    if (Debugger.IsAttached)
    {
        Console.ReadKey();
    }

    return -1;
}

