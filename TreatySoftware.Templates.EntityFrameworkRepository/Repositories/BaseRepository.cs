using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using TreatySoftware.Templates.EntityFrameworkRepository.Context;

namespace TreatySoftware.Templates.EntityFrameworkRepository.Repositories;

/// <summary>
/// Generic EF Core repository base. Method signatures intentionally mirror IBaseRepository&lt;TEntity&gt;
/// from the Domain project so that concrete repositories can implement the interface with no extra work:
///
///   public class ExampleRepository : BaseRepository&lt;ExampleEntity&gt;, IExampleRepository
///   {
///       public ExampleRepository(AppDbContext context, ILogger&lt;ExampleRepository&gt; logger)
///           : base(context, logger) { }
///   }
///
/// This class does NOT reference the Domain project — add the project reference yourself
/// when pairing with the ts-domain template.
/// </summary>
public abstract class BaseRepository<TEntity> where TEntity : class
{
    protected readonly AppDbContext Context;
    protected readonly ILogger Logger;

    protected BaseRepository(AppDbContext context, ILogger logger)
    {
        ArgumentNullException.ThrowIfNull(context);
        ArgumentNullException.ThrowIfNull(logger);

        Context = context;
        Logger = logger;
    }

    #region Read

    /// <summary>
    /// Returns the first entity matching the predicate, or null if not found.
    /// </summary>
    public virtual async Task<TEntity?> GetAsync(
        Expression<Func<TEntity, bool>> predicate,
        CancellationToken cancellationToken = default)
    {
        return await Context.Set<TEntity>()
            .AsNoTracking()
            .FirstOrDefaultAsync(predicate, cancellationToken);
    }

    /// <summary>
    /// Returns all entities matching the predicate, with optional ordering.
    /// </summary>
    public virtual async Task<List<TEntity>> GetAllAsync(
        Expression<Func<TEntity, bool>>? predicate = null,
        Expression<Func<TEntity, object>>? orderBy = null,
        bool ascending = true,
        CancellationToken cancellationToken = default)
    {
        var query = Context.Set<TEntity>().AsNoTracking();

        if (predicate is not null)
            query = query.Where(predicate);

        if (orderBy is not null)
            query = ascending ? query.OrderBy(orderBy) : query.OrderByDescending(orderBy);

        return await query.ToListAsync(cancellationToken);
    }

    /// <summary>
    /// Returns a paged subset of entities matching the predicate.
    /// </summary>
    public virtual async Task<List<TEntity>> GetPagedAsync(
        int pageNumber,
        int pageSize,
        Expression<Func<TEntity, bool>>? predicate = null,
        Expression<Func<TEntity, object>>? orderBy = null,
        bool ascending = true,
        CancellationToken cancellationToken = default)
    {
        var query = Context.Set<TEntity>().AsNoTracking();

        if (predicate is not null)
            query = query.Where(predicate);

        if (orderBy is not null)
            query = ascending ? query.OrderBy(orderBy) : query.OrderByDescending(orderBy);

        return await query
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);
    }

    /// <summary>
    /// Returns true if any entity matches the predicate.
    /// </summary>
    public virtual async Task<bool> ExistsAsync(
        Expression<Func<TEntity, bool>> predicate,
        CancellationToken cancellationToken = default)
    {
        return await Context.Set<TEntity>()
            .AsNoTracking()
            .AnyAsync(predicate, cancellationToken);
    }

    /// <summary>
    /// Projects entities to a different shape, fetching only the required columns.
    /// Use this for list views and read-only queries to avoid loading full entities.
    /// </summary>
    public virtual async Task<List<TResult>> GetProjectedAsync<TResult>(
        Expression<Func<TEntity, TResult>> selector,
        Expression<Func<TEntity, bool>>? predicate = null,
        CancellationToken cancellationToken = default)
    {
        var query = Context.Set<TEntity>().AsNoTracking();

        if (predicate is not null)
            query = query.Where(predicate);

        return await query.Select(selector).ToListAsync(cancellationToken);
    }

    #endregion

    #region Aggregation

    /// <summary>
    /// Returns the total count of entities matching the predicate.
    /// </summary>
    public virtual async Task<int> CountAsync(
        Expression<Func<TEntity, bool>>? predicate = null,
        CancellationToken cancellationToken = default)
    {
        var query = Context.Set<TEntity>().AsNoTracking();

        if (predicate is not null)
            query = query.Where(predicate);

        return await query.CountAsync(cancellationToken);
    }

    /// <summary>
    /// Returns the sum of a numeric selector over entities matching the predicate.
    /// </summary>
    public virtual async Task<decimal> SumAsync(
        Expression<Func<TEntity, decimal>> selector,
        Expression<Func<TEntity, bool>>? predicate = null,
        CancellationToken cancellationToken = default)
    {
        var query = Context.Set<TEntity>().AsNoTracking();

        if (predicate is not null)
            query = query.Where(predicate);

        return await query.SumAsync(selector, cancellationToken);
    }

    /// <summary>
    /// Returns the average of a numeric selector over entities matching the predicate.
    /// Returns null if no entities match.
    /// </summary>
    public virtual async Task<decimal?> AverageAsync(
        Expression<Func<TEntity, decimal>> selector,
        Expression<Func<TEntity, bool>>? predicate = null,
        CancellationToken cancellationToken = default)
    {
        var query = Context.Set<TEntity>().AsNoTracking();

        if (predicate is not null)
            query = query.Where(predicate);

        if (!await query.AnyAsync(cancellationToken))
            return null;

        return await query.AverageAsync(selector, cancellationToken);
    }

    #endregion

    #region Create

    /// <summary>
    /// Adds a single entity and returns its generated Id.
    /// Assumes the entity exposes an int Id property following the standard convention.
    /// </summary>
    public virtual async Task<int> AddAsync(
        TEntity entity,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(entity);

        await Context.Set<TEntity>().AddAsync(entity, cancellationToken);
        await Context.SaveChangesAsync(cancellationToken);

        var idProperty = typeof(TEntity).GetProperty("Id");
        return idProperty is not null ? (int)(idProperty.GetValue(entity) ?? 0) : 0;
    }

    /// <summary>
    /// Adds a collection of entities in a single batch.
    /// </summary>
    public virtual async Task AddRangeAsync(
        IEnumerable<TEntity> entities,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(entities);

        await Context.Set<TEntity>().AddRangeAsync(entities, cancellationToken);
        await Context.SaveChangesAsync(cancellationToken);
    }

    #endregion

    #region Update

    /// <summary>
    /// Updates an existing entity.
    /// </summary>
    public virtual async Task UpdateAsync(
        TEntity entity,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(entity);

        Context.Set<TEntity>().Update(entity);
        await Context.SaveChangesAsync(cancellationToken);
    }

    /// <summary>
    /// Updates a collection of entities in a single batch.
    /// </summary>
    public virtual async Task UpdateRangeAsync(
        IEnumerable<TEntity> entities,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(entities);

        Context.Set<TEntity>().UpdateRange(entities);
        await Context.SaveChangesAsync(cancellationToken);
    }

    #endregion

    #region Delete

    /// <summary>
    /// Deletes an existing entity.
    /// </summary>
    public virtual async Task DeleteAsync(
        TEntity entity,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(entity);

        Context.Set<TEntity>().Remove(entity);
        await Context.SaveChangesAsync(cancellationToken);
    }

    /// <summary>
    /// Loads and deletes all entities matching the predicate in a single operation.
    /// </summary>
    public virtual async Task DeleteRangeAsync(
        Expression<Func<TEntity, bool>> predicate,
        CancellationToken cancellationToken = default)
    {
        var entities = await Context.Set<TEntity>()
            .Where(predicate)
            .ToListAsync(cancellationToken);

        Context.Set<TEntity>().RemoveRange(entities);
        await Context.SaveChangesAsync(cancellationToken);
    }

    #endregion
}
