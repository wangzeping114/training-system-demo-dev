using Microsoft.EntityFrameworkCore;
using TrainingSystem.Domain.Organization.Aggregates;
using TrainingSystem.Domain.Organization.Repositories;
using TrainingSystem.Infrastructure.Persistence;

namespace TrainingSystem.Infrastructure.Repositories;

public sealed class RoleRepository(TrainingDbContext dbContext) : IRoleRepository
{
    public Task<Role?> GetByCodeAsync(string code, CancellationToken cancellationToken = default)
    {
        return dbContext.Roles.FirstOrDefaultAsync(
            role => role.Code == code,
            cancellationToken);
    }

    public void Add(Role role)
    {
        dbContext.Roles.Add(role);
    }
}
