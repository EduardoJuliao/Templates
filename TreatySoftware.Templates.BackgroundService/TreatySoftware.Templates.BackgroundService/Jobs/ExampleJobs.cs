using Hangfire;
using Hangfire.Console;
using Hangfire.Server;

namespace TreatySoftware.Templates.BackgroundService.Jobs;

/// <summary>
/// Example job class demonstrating Hangfire job patterns.
/// Jobs should be stateless and use dependency injection for services.
/// </summary>
public class ExampleJobs
{
    private readonly ILogger<ExampleJobs> _logger;

    public ExampleJobs(ILogger<ExampleJobs> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Simple job that logs a message.
    /// Usage: BackgroundJob.Enqueue<ExampleJobs>(x => x.SimpleJob());
    /// </summary>
    public void SimpleJob(PerformContext? context = null)
    {
        _logger.LogInformation("Simple job executed at {Time}", DateTime.UtcNow);
        context?.WriteLine($"Simple job executed at {DateTime.UtcNow:yyyy-MM-dd HH:mm:ss} UTC");
    }

    /// <summary>
    /// Job with parameters demonstrating Hangfire Console output.
    /// Usage: BackgroundJob.Enqueue<ExampleJobs>(x => x.JobWithParameters("Hello", 42, null));
    /// </summary>
    public void JobWithParameters(string message, int count, PerformContext? context = null)
    {
        _logger.LogInformation("Processing job with message: {Message}, count: {Count}", message, count);
        context?.WriteLine($"Processing job with message: '{message}', count: {count}");

        // Create a progress bar in Hangfire Console
        var progressBar = context?.WriteProgressBar();

        for (int i = 0; i < count; i++)
        {
            _logger.LogDebug("Iteration {Index}: {Message}", i + 1, message);
            context?.WriteLine($"  Iteration {i + 1}/{count}: {message}");

            // Update progress bar
            progressBar?.SetValue((i + 1) * 100 / count);

            // Simulate work
            Thread.Sleep(100);
        }

        context?.WriteLine("Job completed successfully!", ConsoleTextColor.Green);
    }

    /// <summary>
    /// Long-running job with cancellation support and console output.
    /// Hangfire automatically provides cancellation token for job cancellation.
    /// </summary>
    public async Task LongRunningJobAsync(PerformContext? context, IJobCancellationToken cancellationToken)
    {
        _logger.LogInformation("Starting long-running job");
        context?.WriteLine("Starting long-running job...", ConsoleTextColor.Cyan);

        var progressBar = context?.WriteProgressBar("Processing");

        for (int i = 0; i < 10; i++)
        {
            cancellationToken.ThrowIfCancellationRequested();

            _logger.LogInformation("Processing step {Step}/10", i + 1);
            context?.WriteLine($"Processing step {i + 1}/10");

            // Update progress
            progressBar?.SetValue((i + 1) * 10);

            await Task.Delay(1000, cancellationToken.ShutdownToken);
        }

        _logger.LogInformation("Long-running job completed");
        context?.WriteLine("Long-running job completed!", ConsoleTextColor.Green);
    }

    /// <summary>
    /// Job that chains to another job upon completion.
    /// Demonstrates job continuations.
    /// </summary>
    public void ParentJob()
    {
        _logger.LogInformation("Parent job executing");

        // Schedule child job to run after this job completes
        BackgroundJob.ContinueJobWith(
            JobStorage.Current.GetMonitoringApi().SucceededJobs(0, 1).FirstOrDefault().Key,
            () => ChildJob());
    }

    /// <summary>
    /// Child job that runs after parent job completes.
    /// </summary>
    public void ChildJob()
    {
        _logger.LogInformation("Child job executing after parent completed");
    }

    /// <summary>
    /// Job that can be retried on failure.
    /// Use [AutomaticRetry] attribute to configure retry behavior.
    /// </summary>
    [AutomaticRetry(Attempts = 3, DelaysInSeconds = new[] { 60, 300, 900 })]
    public async Task RetryableJobAsync(PerformContext? context = null)
    {
        _logger.LogInformation("Attempting retryable job");
        context?.WriteLine("Attempting retryable job...");

        // Simulate potential failure
        var random = new Random();
        if (random.Next(0, 2) == 0)
        {
            context?.WriteLine("Simulated failure - job will be retried", ConsoleTextColor.Red);
            throw new InvalidOperationException("Random failure for retry demonstration");
        }

        await Task.CompletedTask;
        _logger.LogInformation("Retryable job completed successfully");
        context?.WriteLine("Retryable job completed successfully!", ConsoleTextColor.Green);
    }

    /// <summary>
    /// Job with specific queue assignment.
    /// Usage: BackgroundJob.Enqueue<ExampleJobs>(x => x.CriticalJob(null));
    /// </summary>
    [Queue("critical")]
    public void CriticalJob(PerformContext? context = null)
    {
        _logger.LogWarning("Critical job executing with high priority");
        context?.WriteLine("CRITICAL: High priority job executing!", ConsoleTextColor.Red);
    }

    /// <summary>
    /// Job with low priority assigned to specific queue.
    /// </summary>
    [Queue("low")]
    public void LowPriorityJob()
    {
        _logger.LogInformation("Low priority job executing");
    }

    /// <summary>
    /// Job that demonstrates batch operations with progress tracking.
    /// </summary>
    public async Task BatchOperationAsync(IEnumerable<int> itemIds, PerformContext? context = null)
    {
        var items = itemIds.ToList();
        _logger.LogInformation("Processing batch of {Count} items", items.Count);
        context?.WriteLine($"Processing batch of {items.Count} items");

        var progressBar = context?.WriteProgressBar("Batch Progress");

        for (int i = 0; i < items.Count; i++)
        {
            var itemId = items[i];
            _logger.LogDebug("Processing item {ItemId}", itemId);
            context?.WriteLine($"  Processing item {itemId} ({i + 1}/{items.Count})");

            // Update progress
            progressBar?.SetValue((i + 1) * 100 / items.Count);

            await Task.Delay(100); // Simulate work
        }

        _logger.LogInformation("Batch operation completed");
        context?.WriteLine($"Batch operation completed! Processed {items.Count} items.", ConsoleTextColor.Green);
    }
}
