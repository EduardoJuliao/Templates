using Microsoft.Data.SqlClient;
using Xunit;

namespace TreatySoftware.Templates.RepositoryIntegrationTests.Fixtures
{
    /// <summary>
    /// Hybrid database fixture that automatically selects the best database approach:
    /// - SQL LocalDB for Azure DevOps (Windows agents)  
    /// - Testcontainers for local development
    /// </summary>
    public class DatabaseFixture : IAsyncLifetime
    {
        private IAsyncLifetime _actualFixture;
        public SqlConnection Connection => GetConnection();

        /// <summary>
        /// Full connection string with credentials - use this to create fresh DbContext instances in tests
        /// </summary>
        public string ConnectionString => GetConnectionString();

        public async ValueTask InitializeAsync()
        {
            // Determine which fixture to use based on environment
            if (IsAzureDevOps())
            {
                Console.WriteLine("🏗️  Detected Azure DevOps - Using SQL LocalDB");
                _actualFixture = new SqlLocalDbFixture();
            }
            else
            {
                Console.WriteLine("🐳 Detected local development - Using Testcontainers");
                _actualFixture = new SqlContainerFixture();
            }

            await _actualFixture.InitializeAsync();
        }

        public async ValueTask DisposeAsync()
        {
            if (_actualFixture != null)
            {
                await _actualFixture.DisposeAsync();
            }
        }

        private SqlConnection GetConnection()
        {
            if (_actualFixture is SqlLocalDbFixture localDb)
            {
                return localDb.Connection;
            }
            else if (_actualFixture is SqlContainerFixture container)
            {
                return container.Connection;
            }
            else
            {
                throw new InvalidOperationException("Database fixture not initialized");
            }
        }

        private string GetConnectionString()
        {
            if (_actualFixture is SqlLocalDbFixture localDb)
            {
                return localDb.ConnectionString;
            }
            else if (_actualFixture is SqlContainerFixture container)
            {
                return container.ConnectionString;
            }
            else
            {
                throw new InvalidOperationException("Database fixture not initialized");
            }
        }

        private static bool IsAzureDevOps()
        {
            // Check for Azure DevOps environment variables
            return !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("AGENT_NAME")) ||
                   !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("TF_BUILD")) ||
                   !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("BUILD_BUILDID"));
        }
    }
}