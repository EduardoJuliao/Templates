using Microsoft.Data.SqlClient;
using Dapper;
using Xunit;

namespace TreatySoftware.Templates.RepositoryIntegrationTests.Fixtures
{
    public class SqlLocalDbFixture : IAsyncLifetime
    {
        public SqlConnection Connection { get; private set; }

        /// <summary>
        /// Full connection string - use this to create fresh DbContext instances in tests
        /// </summary>
        public string ConnectionString { get; private set; }

        private readonly string _databaseName = $"TestDb_{Guid.NewGuid():N}";

        public async ValueTask InitializeAsync()
        {
            // First connect to master database to create our test database
            var masterConnectionString = @"Server=(localdb)\MSSQLLocalDB;Database=master;Integrated Security=true;Connection Timeout=60;";
            
            using (var masterConnection = new SqlConnection(masterConnectionString))
            {
                await masterConnection.OpenAsync();
                
                // Create the test database
                var createDbSql = $"CREATE DATABASE [{_databaseName}]";
                await masterConnection.ExecuteAsync(createDbSql);
            }
            
            // Now connect to our test database
            var connectionString = $@"Server=(localdb)\MSSQLLocalDB;Database={_databaseName};Integrated Security=true;Connection Timeout=60;";
            ConnectionString = connectionString;  // Expose full connection string
            Connection = new SqlConnection(connectionString);
            await Connection.OpenAsync();

            DatabaseCreation.InitializeDatabase(connectionString);
        }

        public async ValueTask DisposeAsync()
        {
            if (Connection != null)
            {
                // Clean up the test database
                try
                {
                    Connection.ChangeDatabase("master");
                    await Connection.ExecuteAsync($"DROP DATABASE IF EXISTS [{_databaseName}]");
                }
                catch
                {
                    // Ignore cleanup errors
                }
                finally
                {
                    Connection?.Dispose();
                }
            }
        }
    }
}