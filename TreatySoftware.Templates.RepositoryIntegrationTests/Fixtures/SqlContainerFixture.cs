using Microsoft.Data.SqlClient;
using Dapper;
using DotNet.Testcontainers.Builders;
using DotNet.Testcontainers.Images;
using Testcontainers.MsSql;
using Xunit;

namespace TreatySoftware.Templates.RepositoryIntegrationTests.Fixtures
{
    public class SqlContainerFixture : IAsyncLifetime
    {
        public MsSqlContainer Container { get; private set; }
        public SqlConnection Connection { get; private set; }

        /// <summary>
        /// Full connection string with credentials - use this to create fresh DbContext instances in tests
        /// </summary>
        public string ConnectionString { get; private set; }

        public async ValueTask InitializeAsync()
        {
            try
            {
                Container = new MsSqlBuilder()
                    .WithImage("mcr.microsoft.com/mssql/server:2019-latest")
                    .WithPassword("MyStrong123Password!")
                    .WithEnvironment("ACCEPT_EULA", "Y")
                    .WithEnvironment("MSSQL_SA_PASSWORD", "MyStrong123Password!")
                    .WithEnvironment("MSSQL_PID", "Express")
                    .WithWaitStrategy(Wait.ForUnixContainer()
                        .UntilMessageIsLogged("SQL Server is now ready for client connections"))
                    .WithCleanUp(true)
                    .WithImagePullPolicy(PullPolicy.Missing)
                    .WithStartupCallback((container, ct) =>
                    {
                        Console.WriteLine($"🔌 Container started: {container.Hostname}:{container.GetMappedPublicPort(1433)}");
                        return Task.CompletedTask;
                    })
                    .Build();

                Console.WriteLine("🚀 Starting SQL Server container...");
                await Container.StartAsync();

                // Add SSL parameters and connection timeout to base connection string for Docker containers
                var baseConnectionString = Container.GetConnectionString();
                var secureConnectionString = $"{baseConnectionString};Encrypt=False;Connection Timeout=60";

                var masterConnectionString = secureConnectionString.Replace("Database=tempdb", "Database=master");
                var testDatabaseName = $"TestDb_{Guid.NewGuid().ToString("N")}";

                Console.WriteLine($"📊 Creating test database: {testDatabaseName}");
                using (var masterConnection = new SqlConnection(masterConnectionString))
                {
                    await masterConnection.OpenAsync();

                    var createDbSql = $"CREATE DATABASE [{testDatabaseName}]";
                    await masterConnection.ExecuteAsync(createDbSql);
                }

                var testConnectionString = secureConnectionString.Replace("Database=master", $"Database={testDatabaseName}");
                ConnectionString = testConnectionString;  // Expose full connection string with credentials
                Connection = new SqlConnection(testConnectionString);

                Console.WriteLine("🔗 Opening test database connection...");
                await Connection.OpenAsync();

                Console.WriteLine("🏗️  Initializing database schema...");
                DatabaseCreation.InitializeDatabase(testConnectionString);

                Console.WriteLine("✅ Database fixture initialization complete");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Database fixture initialization failed: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                throw;
            }
        }

        public async ValueTask DisposeAsync()
        {
            try
            {
                Console.WriteLine("🧹 Cleaning up database fixture...");

                if (Connection != null)
                {
                    Connection.Close();
                    Connection.Dispose();
                }

                if (Container != null)
                {
                    await Container.DisposeAsync();
                }

                Console.WriteLine("✅ Database fixture cleanup complete");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"⚠️  Database fixture cleanup warning: {ex.Message}");
                // Don't rethrow dispose exceptions
            }
        }
    }

}
