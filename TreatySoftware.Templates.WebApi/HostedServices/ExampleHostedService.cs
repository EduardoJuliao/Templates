namespace TreatySoftware.Templates.WebApi.HostedServices;

// Register in Program.cs: builder.Services.AddHostedService<ExampleHostedService>();
public class ExampleHostedService(ILogger<ExampleHostedService> logger) : BackgroundService
{
    private readonly TimeSpan _interval = TimeSpan.FromMinutes(5);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        logger.LogInformation("{Service} started", nameof(ExampleHostedService));

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await DoWorkAsync(stoppingToken);
            }
            catch (OperationCanceledException)
            {
                break;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "{Service} encountered an error", nameof(ExampleHostedService));
            }

            await Task.Delay(_interval, stoppingToken);
        }

        logger.LogInformation("{Service} stopped", nameof(ExampleHostedService));
    }

    private async Task DoWorkAsync(CancellationToken cancellationToken)
    {
        logger.LogInformation("{Service} running at {Time}", nameof(ExampleHostedService), DateTimeOffset.UtcNow);

        // TODO: Add background work here
        await Task.CompletedTask;
    }
}
