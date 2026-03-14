using Hangfire;
using Hangfire.Console;
using Hangfire.Server;

namespace TreatySoftware.Templates.BackgroundService.Jobs;

/// <summary>
/// Example of a data processing job with progress reporting.
/// Demonstrates best practices for background data processing.
/// </summary>
public class DataProcessingJob
{
    private readonly ILogger<DataProcessingJob> _logger;

    public DataProcessingJob(ILogger<DataProcessingJob> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Process large dataset with progress reporting.
    /// PerformContext provides access to job context for progress updates.
    /// </summary>
    [AutomaticRetry(Attempts = 2)]
    [Queue("default")]
    public async Task ProcessDataAsync(int recordCount, PerformContext? context)
    {
        _logger.LogInformation("Starting data processing job for {RecordCount} records", recordCount);
        context?.WriteLine($"Starting data processing for {recordCount:N0} records", ConsoleTextColor.Cyan);

        var batchSize = 100;
        var totalBatches = (int)Math.Ceiling(recordCount / (double)batchSize);

        context?.WriteLine($"Configuration: Batch size = {batchSize}, Total batches = {totalBatches}");

        // Create progress bar for overall progress
        var progressBar = context?.WriteProgressBar("Overall Progress");

        var startTime = DateTime.UtcNow;

        for (int batch = 0; batch < totalBatches; batch++)
        {
            var currentBatch = batch + 1;
            var recordsInBatch = Math.Min(batchSize, recordCount - (batch * batchSize));

            _logger.LogInformation(
                "Processing batch {CurrentBatch}/{TotalBatches} ({RecordsInBatch} records)",
                currentBatch,
                totalBatches,
                recordsInBatch);

            context?.WriteLine($"Batch {currentBatch}/{totalBatches}: Processing {recordsInBatch} records");

            // Update job progress in Hangfire Dashboard
            context?.SetJobParameter("Progress", $"{currentBatch}/{totalBatches}");
            context?.SetJobParameter("ProcessedRecords", Math.Min(currentBatch * batchSize, recordCount));

            // Simulate data processing
            await ProcessBatchAsync(recordsInBatch, context);

            // Calculate and report progress percentage
            var progressPercent = (int)((currentBatch / (double)totalBatches) * 100);
            _logger.LogInformation("Progress: {Percent}%", progressPercent);

            // Update progress bar
            progressBar?.SetValue(progressPercent);

            // Calculate estimated time remaining
            var elapsed = DateTime.UtcNow - startTime;
            var estimatedTotal = elapsed.TotalSeconds * totalBatches / currentBatch;
            var remaining = TimeSpan.FromSeconds(estimatedTotal - elapsed.TotalSeconds);

            if (currentBatch < totalBatches)
            {
                context?.WriteLine($"  Progress: {progressPercent}% | ETA: {remaining:mm\\:ss} remaining", ConsoleTextColor.Gray);
            }
        }

        var totalTime = DateTime.UtcNow - startTime;
        _logger.LogInformation("Data processing job completed successfully in {Duration}", totalTime);
        context?.WriteLine($"Data processing completed successfully!", ConsoleTextColor.Green);
        context?.WriteLine($"Total time: {totalTime:mm\\:ss\\.fff}", ConsoleTextColor.Green);
        context?.WriteLine($"Records processed: {recordCount:N0}", ConsoleTextColor.Green);
        context?.WriteLine($"Average rate: {recordCount / totalTime.TotalSeconds:N0} records/second", ConsoleTextColor.Green);
    }

    /// <summary>
    /// Process a single batch of records.
    /// </summary>
    private async Task ProcessBatchAsync(int recordCount, PerformContext? context = null)
    {
        // Simulate processing time with mini progress bar
        var batchProgress = context?.WriteProgressBar("  Batch Progress");

        for (int i = 0; i < recordCount; i += 10)
        {
            await Task.Delay(100);
            var progress = Math.Min((i + 10) * 100 / recordCount, 100);
            batchProgress?.SetValue(progress);
        }

        // In real implementation:
        // - Read from database/file/API
        // - Transform data
        // - Write to destination
        // - Handle errors gracefully
    }

    /// <summary>
    /// Clean up old records - example of a maintenance job.
    /// </summary>
    [AutomaticRetry(Attempts = 1)]
    public async Task CleanupOldRecordsAsync(int daysOld, PerformContext? context = null)
    {
        _logger.LogInformation("Cleaning up records older than {DaysOld} days", daysOld);
        context?.WriteLine($"Starting cleanup of records older than {daysOld} days", ConsoleTextColor.Cyan);

        var cutoffDate = DateTime.UtcNow.AddDays(-daysOld);
        context?.WriteLine($"Cutoff date: {cutoffDate:yyyy-MM-dd HH:mm:ss} UTC");

        var progressBar = context?.WriteProgressBar("Cleanup Progress");

        // Simulate cleanup phases
        var phases = new[] { "Scanning records", "Archiving data", "Deleting records", "Updating statistics" };

        for (int i = 0; i < phases.Length; i++)
        {
            context?.WriteLine($"Phase {i + 1}/{phases.Length}: {phases[i]}...");
            await Task.Delay(250); // Simulate work
            progressBar?.SetValue((i + 1) * 25);
        }

        // In real implementation:
        // - Query database for old records
        // - Delete or archive records
        // - Update statistics
        // - Send notification

        _logger.LogInformation("Cleanup completed. Cutoff date: {CutoffDate}", cutoffDate);
        context?.WriteLine("Cleanup completed successfully!", ConsoleTextColor.Green);
    }

    /// <summary>
    /// Generate report - example of a scheduled reporting job.
    /// </summary>
    public async Task GenerateReportAsync(string reportType, DateTime startDate, DateTime endDate, PerformContext? context = null)
    {
        _logger.LogInformation(
            "Generating {ReportType} report for period {StartDate} to {EndDate}",
            reportType,
            startDate.ToString("yyyy-MM-dd"),
            endDate.ToString("yyyy-MM-dd"));

        context?.WriteLine($"Generating {reportType} Report", ConsoleTextColor.Cyan);
        context?.WriteLine($"Period: {startDate:yyyy-MM-dd} to {endDate:yyyy-MM-dd}");

        var progressBar = context?.WriteProgressBar("Report Generation");

        // Simulate report generation steps
        var steps = new[]
        {
            "Querying data from database",
            "Aggregating statistics",
            "Generating charts and graphs",
            "Formatting report document",
            "Saving report file",
            "Sending notification"
        };

        for (int i = 0; i < steps.Length; i++)
        {
            context?.WriteLine($"Step {i + 1}/{steps.Length}: {steps[i]}...");
            await Task.Delay(333); // Simulate work
            progressBar?.SetValue((i + 1) * 100 / steps.Length);
        }

        // In real implementation:
        // - Query data for report period
        // - Generate report (PDF, Excel, etc.)
        // - Store report
        // - Send email notification
        // - Update dashboard

        _logger.LogInformation("Report generation completed: {ReportType}", reportType);
        context?.WriteLine($"Report generation completed successfully!", ConsoleTextColor.Green);
        context?.WriteLine($"Report type: {reportType}", ConsoleTextColor.Green);
    }
}
