using System.Reflection;
using DbUp;
using DbUp.Engine;
using DbUp.Engine.Output;
using Microsoft.Extensions.Logging;

namespace TreatySoftware.Templates.DbRunner
{
    public class DbUpgradeRunner(
        ILogger logger,
        string connectionString)
    {
        private readonly IUpgradeLog _dbLogger = new DbUpLogger(logger);

        public void UpgradeDatabase(params string[] args)
        {
            EnsureDatabase.For.SqlDatabase(connectionString);

            UpgradeEngine upgradeEngine =
                DeployChanges.To
                    .SqlDatabase(connectionString)
                    .WithScriptsEmbeddedInAssembly(Assembly.GetEntryAssembly() ?? Assembly.GetExecutingAssembly(),
                        s => s.Contains(".sql"))
                    .LogTo(_dbLogger)
                    .WithExecutionTimeout(TimeSpan.FromMinutes(30))
                    .Build();

            var result = upgradeEngine.PerformUpgrade();

            if (!result.Successful)
            {
                throw result.Error;
            }

            logger.LogInformation("Database upgrade successful.");
        }
    }
}
