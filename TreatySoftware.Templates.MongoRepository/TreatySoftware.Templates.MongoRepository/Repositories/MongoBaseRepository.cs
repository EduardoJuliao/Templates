using System.Linq.Expressions;
using Microsoft.Extensions.Logging;
using MongoDB.Driver;
using TreatySoftware.Templates.MongoRepository.Context;

namespace TreatySoftware.Templates.MongoRepository.Repositories;

/// <summary>
/// Generic MongoDB repository base. Method signatures mirror EF's BaseRepository&lt;TEntity&gt;
/// from the ts-efrepository template for a consistent developer experience across storage backends.
///
/// Usage:
///   public class ExampleMongoRepository : MongoBaseRepository&lt;ExampleEntity&gt;
///   {
///       public ExampleMongoRepository(MongoDbContext context, ILogger&lt;ExampleMongoRepository&gt; logger)
///           : base(context, "examples", logger) { }
///   }
///
/// This class does NOT reference the Domain project — add the project reference yourself
/// when pairing with the ts-domain template.
/// </summary>
public abstract class MongoBaseRepository<TEntity> where TEntity : class
{
    protected readonly IMongoCollection<TEntity> Collection;
    protected readonly ILogger Logger;

    protected MongoBaseRepository(MongoDbContext context, string collectionName, ILogger logger)
    {
        ArgumentNullException.ThrowIfNull(context);
        ArgumentException.ThrowIfNullOrWhiteSpace(collectionName);
        ArgumentNullException.ThrowIfNull(logger);

        Collection = context.GetCollection<TEntity>(collectionName);
        Logger = logger;
    }

    #region Read

    /// <summary>Returns the first document matching the predicate, or null if not found.</summary>
    public virtual async Task<TEntity?> GetAsync(
        Expression<Func<TEntity, bool>> predicate,
        CancellationToken cancellationToken = default)
    {
        return await Collection.Find(predicate).FirstOrDefaultAsync(cancellationToken);
    }

    /// <summary>Returns all documents matching the predicate, with optional ordering.</summary>
    public virtual async Task<List<TEntity>> GetAllAsync(
        Expression<Func<TEntity, bool>>? predicate = null,
        Expression<Func<TEntity, object>>? orderBy = null,
        bool ascending = true,
        CancellationToken cancellationToken = default)
    {
        var filter = predicate is not null
            ? Builders<TEntity>.Filter.Where(predicate)
            : Builders<TEntity>.Filter.Empty;

        var query = Collection.Find(filter);

        if (orderBy is not null)
        {
            var sort = ascending
                ? Builders<TEntity>.Sort.Ascending(orderBy)
                : Builders<TEntity>.Sort.Descending(orderBy);
            query = query.Sort(sort);
        }

        return await query.ToListAsync(cancellationToken);
    }

    /// <summary>Returns a paged subset of documents matching the predicate.</summary>
    public virtual async Task<List<TEntity>> GetPagedAsync(
        int pageNumber,
        int pageSize,
        Expression<Func<TEntity, bool>>? predicate = null,
        Expression<Func<TEntity, object>>? orderBy = null,
        bool ascending = true,
        CancellationToken cancellationToken = default)
    {
        var filter = predicate is not null
            ? Builders<TEntity>.Filter.Where(predicate)
            : Builders<TEntity>.Filter.Empty;

        var query = Collection.Find(filter);

        if (orderBy is not null)
        {
            var sort = ascending
                ? Builders<TEntity>.Sort.Ascending(orderBy)
                : Builders<TEntity>.Sort.Descending(orderBy);
            query = query.Sort(sort);
        }

        return await query
            .Skip((pageNumber - 1) * pageSize)
            .Limit(pageSize)
            .ToListAsync(cancellationToken);
    }

    /// <summary>Returns true if any document matches the predicate.</summary>
    public virtual async Task<bool> ExistsAsync(
        Expression<Func<TEntity, bool>> predicate,
        CancellationToken cancellationToken = default)
    {
        return await Collection.Find(predicate).AnyAsync(cancellationToken);
    }

    /// <summary>Projects documents to a different shape, fetching only the required fields.</summary>
    public virtual async Task<List<TResult>> GetProjectedAsync<TResult>(
        Expression<Func<TEntity, TResult>> selector,
        Expression<Func<TEntity, bool>>? predicate = null,
        CancellationToken cancellationToken = default)
    {
        var filter = predicate is not null
            ? Builders<TEntity>.Filter.Where(predicate)
            : Builders<TEntity>.Filter.Empty;

        return await Collection.Find(filter).Project(selector).ToListAsync(cancellationToken);
    }

    #endregion

    #region Aggregation

    /// <summary>Returns the total count of documents matching the predicate.</summary>
    public virtual async Task<long> CountAsync(
        Expression<Func<TEntity, bool>>? predicate = null,
        CancellationToken cancellationToken = default)
    {
        var filter = predicate is not null
            ? Builders<TEntity>.Filter.Where(predicate)
            : Builders<TEntity>.Filter.Empty;

        return await Collection.CountDocumentsAsync(filter, cancellationToken: cancellationToken);
    }

    #endregion

    #region Create

    /// <summary>Inserts a single document. MongoDB generates the _id automatically.</summary>
    public virtual async Task AddAsync(
        TEntity entity,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(entity);
        await Collection.InsertOneAsync(entity, cancellationToken: cancellationToken);
    }

    /// <summary>Inserts a collection of documents in a single batch.</summary>
    public virtual async Task AddRangeAsync(
        IEnumerable<TEntity> entities,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(entities);
        await Collection.InsertManyAsync(entities, cancellationToken: cancellationToken);
    }

    #endregion

    #region Update

    /// <summary>Replaces the first document matching the predicate with the provided entity.</summary>
    public virtual async Task UpdateAsync(
        Expression<Func<TEntity, bool>> predicate,
        TEntity entity,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(entity);
        await Collection.ReplaceOneAsync(predicate, entity, new ReplaceOptions { IsUpsert = false }, cancellationToken);
    }

    #endregion

    #region Delete

    /// <summary>Deletes the first document matching the predicate.</summary>
    public virtual async Task DeleteAsync(
        Expression<Func<TEntity, bool>> predicate,
        CancellationToken cancellationToken = default)
    {
        await Collection.DeleteOneAsync(predicate, cancellationToken);
    }

    /// <summary>Deletes all documents matching the predicate.</summary>
    public virtual async Task DeleteRangeAsync(
        Expression<Func<TEntity, bool>> predicate,
        CancellationToken cancellationToken = default)
    {
        await Collection.DeleteManyAsync(predicate, cancellationToken);
    }

    #endregion
}
