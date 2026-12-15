using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using TrainingSystem.Domain.Organization.Repositories;
using TrainingSystem.Infrastructure.Persistence;

namespace TrainingSystem.Infrastructure.Repositories;

public class EfRepository<TEntity> : IRepository<TEntity>
    where TEntity : class
{
    protected TrainingDbContext DbContext { get; }

    protected DbSet<TEntity> Entities => DbContext.Set<TEntity>();

    public EfRepository(TrainingDbContext dbContext)
    {
        DbContext = dbContext;
    }

    public Task<TEntity?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return Entities.FindAsync([id], cancellationToken).AsTask();
    }

    public async Task<IReadOnlyList<TEntity>> GetPageAsync(
        Expression<Func<TEntity, bool>> predicate,
        Expression<Func<TEntity, object>> orderBy,
        bool descending,
        int skip,
        int take,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(predicate);
        ArgumentNullException.ThrowIfNull(orderBy);
        ArgumentOutOfRangeException.ThrowIfNegative(skip);
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(take);

        var query = Entities.AsNoTracking().Where(predicate);
        query = descending ? query.OrderByDescending(orderBy) : query.OrderBy(orderBy);

        return await query
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);
    }

    public Task<int> CountAsync(Expression<Func<TEntity, bool>> predicate, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(predicate);
        return Entities.CountAsync(predicate, cancellationToken);
    }

    public void Add(TEntity entity)
    {
        Entities.Add(entity);
    }

    public void Update(TEntity entity)
    {
        Entities.Update(entity);
    }

    public void Remove(TEntity entity)
    {
        Entities.Remove(entity);
    }
}
