namespace TreatySoftware.Templates.Domain.Interfaces.Services;

public interface ICacheService
{
    /// <summary>Returns a cached value, or default if the key is absent or expired.</summary>
    Task<T?> GetAsync<T>(string key, CancellationToken cancellationToken = default);

    /// <summary>Stores a value in the cache with an optional absolute expiry.</summary>
    Task SetAsync<T>(string key, T value, TimeSpan? expiry = null, CancellationToken cancellationToken = default);

    /// <summary>Removes a cache entry. No-op if the key does not exist.</summary>
    Task RemoveAsync(string key, CancellationToken cancellationToken = default);

    /// <summary>Returns true if the key exists and has not expired.</summary>
    Task<bool> ExistsAsync(string key, CancellationToken cancellationToken = default);

    /// <summary>
    /// Returns the cached value for <paramref name="key"/>. If absent, invokes
    /// <paramref name="factory"/>, stores the result, and returns it.
    /// </summary>
    Task<T> GetOrSetAsync<T>(string key, Func<Task<T>> factory, TimeSpan? expiry = null, CancellationToken cancellationToken = default);
}
