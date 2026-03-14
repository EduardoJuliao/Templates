using Hangfire;
using TreatySoftware.Templates.BackgroundService.Jobs;

namespace TreatySoftware.Templates.BackgroundService.Extensions;

/// <summary>
/// Extension class for scheduling Hangfire jobs.
/// Provides examples of different job scheduling patterns.
/// </summary>
public static class HangfireJobScheduler
{
    /// <summary>
    /// Schedule all example jobs to demonstrate Hangfire capabilities.
    /// Call this method after the application starts.
    /// </summary>
    public static void ScheduleExampleJobs(ILogger logger)
    {
        logger.LogInformation("Scheduling example Hangfire jobs");

        // Fire-and-forget jobs - execute once, immediately
        ScheduleFireAndForgetJobs(logger);

        // Delayed jobs - execute once, after a delay
        ScheduleDelayedJobs(logger);

        // Recurring jobs - execute on a schedule
        ScheduleRecurringJobs(logger);

        logger.LogInformation("Example jobs scheduled successfully");
    }

    /// <summary>
    /// Schedule fire-and-forget jobs that execute immediately.
    /// </summary>
    private static void ScheduleFireAndForgetJobs(ILogger logger)
    {
        // Simple fire-and-forget job
        BackgroundJob.Enqueue(() => Console.WriteLine("Fire-and-forget: Hello, Hangfire!"));

        // Fire-and-forget job with dependency injection
        BackgroundJob.Enqueue<ExampleJobs>(x => x.SimpleJob(null));

        // Fire-and-forget job with parameters
        BackgroundJob.Enqueue<ExampleJobs>(x => x.JobWithParameters("Example", 5, null));

        // Critical priority job (uses 'critical' queue)
        BackgroundJob.Enqueue<ExampleJobs>(x => x.CriticalJob(null));

        // Low priority job (uses 'low' queue)
        BackgroundJob.Enqueue<ExampleJobs>(x => x.LowPriorityJob());

        logger.LogDebug("Fire-and-forget jobs scheduled");
    }

    /// <summary>
    /// Schedule delayed jobs that execute after a specified delay.
    /// </summary>
    private static void ScheduleDelayedJobs(ILogger logger)
    {
        // Delayed job - runs after 30 seconds
        BackgroundJob.Schedule(
            () => Console.WriteLine("Delayed: This runs after 30 seconds!"),
            TimeSpan.FromSeconds(30));

        // Delayed job with dependency injection - runs after 1 minute
        BackgroundJob.Schedule<ExampleJobs>(
            x => x.JobWithParameters("Delayed job", 3, null),
            TimeSpan.FromMinutes(1));

        // Delayed job - runs at specific time
        var scheduledTime = DateTime.UtcNow.AddMinutes(5);
        BackgroundJob.Schedule<ExampleJobs>(
            x => x.SimpleJob(null),
            scheduledTime);

        logger.LogDebug("Delayed jobs scheduled");
    }

    /// <summary>
    /// Schedule recurring jobs that execute on a schedule.
    /// </summary>
    private static void ScheduleRecurringJobs(ILogger logger)
    {
        // Recurring job - runs every minute
        RecurringJob.AddOrUpdate(
            "console-heartbeat",
            () => Console.WriteLine($"Recurring: Heartbeat at {DateTime.UtcNow:yyyy-MM-dd HH:mm:ss} UTC"),
            Cron.Minutely);

        // Recurring job - runs every hour
        RecurringJob.AddOrUpdate<ExampleJobs>(
            "hourly-simple-job",
            x => x.SimpleJob(null),
            Cron.Hourly);

        // Recurring job - runs daily at 9 AM UTC
        RecurringJob.AddOrUpdate(
            "daily-report",
            () => Console.WriteLine($"Daily Report: Generated at {DateTime.UtcNow:yyyy-MM-dd HH:mm:ss} UTC"),
            Cron.Daily(9),
            new RecurringJobOptions
            {
                TimeZone = TimeZoneInfo.Utc
            });

        // Recurring job - runs every day at midnight
        RecurringJob.AddOrUpdate<DataProcessingJob>(
            "daily-cleanup",
            x => x.CleanupOldRecordsAsync(30, null),
            Cron.Daily);

        // Recurring job - runs every Monday at 8 AM
        RecurringJob.AddOrUpdate<DataProcessingJob>(
            "weekly-report",
            x => x.GenerateReportAsync("Weekly", DateTime.UtcNow.AddDays(-7), DateTime.UtcNow, null),
            Cron.Weekly(DayOfWeek.Monday, 8));

        // Recurring job - custom cron expression (every 15 minutes)
        RecurringJob.AddOrUpdate<ExampleJobs>(
            "every-15-minutes",
            x => x.JobWithParameters("15-minute check", 1, null),
            "*/15 * * * *");

        // Recurring job - monthly on the 1st at 3 AM
        RecurringJob.AddOrUpdate<DataProcessingJob>(
            "monthly-report",
            x => x.GenerateReportAsync("Monthly", DateTime.UtcNow.AddMonths(-1), DateTime.UtcNow, null),
            Cron.Monthly(1, 3));

        logger.LogDebug("Recurring jobs scheduled");
    }

    /// <summary>
    /// Schedule a batch processing job that processes large datasets.
    /// </summary>
    public static string ScheduleBatchProcessing(int recordCount, ILogger logger)
    {
        logger.LogInformation("Scheduling batch processing for {RecordCount} records", recordCount);

        var jobId = BackgroundJob.Enqueue<DataProcessingJob>(
            x => x.ProcessDataAsync(recordCount, null));

        logger.LogInformation("Batch processing job scheduled with ID: {JobId}", jobId);
        return jobId;
    }

    /// <summary>
    /// Schedule a job chain (continuation) where jobs execute in sequence.
    /// </summary>
    public static void ScheduleJobChain(ILogger logger)
    {
        logger.LogInformation("Scheduling job chain");

        // Parent job
        var parentJobId = BackgroundJob.Enqueue<ExampleJobs>(
            x => x.JobWithParameters("Parent job", 3, null));

        // Child job - runs after parent completes successfully
        var childJobId = BackgroundJob.ContinueJobWith<ExampleJobs>(
            parentJobId,
            x => x.JobWithParameters("Child job", 2, null));

        // Grandchild job - runs after child completes successfully
        BackgroundJob.ContinueJobWith<ExampleJobs>(
            childJobId,
            x => x.SimpleJob(null));

        logger.LogInformation("Job chain scheduled");
    }

    /// <summary>
    /// Remove a recurring job by ID.
    /// </summary>
    public static void RemoveRecurringJob(string jobId, ILogger logger)
    {
        RecurringJob.RemoveIfExists(jobId);
        logger.LogInformation("Removed recurring job: {JobId}", jobId);
    }

    /// <summary>
    /// Trigger a recurring job immediately (outside of its schedule).
    /// </summary>
    public static void TriggerRecurringJobNow(string jobId, ILogger logger)
    {
        RecurringJob.TriggerJob(jobId);
        logger.LogInformation("Triggered recurring job immediately: {JobId}", jobId);
    }
}
