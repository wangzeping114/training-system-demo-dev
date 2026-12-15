using Microsoft.EntityFrameworkCore;
using TrainingSystem.Domain.Organization.Aggregates;
using TrainingSystem.Domain.Organization.Repositories;
using TrainingSystem.Infrastructure.Persistence;

namespace TrainingSystem.Infrastructure.Repositories;

public sealed class UserRepository : EfRepository<User>, IUserRepository
{
    public UserRepository(TrainingDbContext dbContext) : base(dbContext)
    {
    }

    public Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default)
    {
        return DbContext.Users
            .Include(user => user.Roles)
            .ThenInclude(assignment => assignment.Role)
            .FirstOrDefaultAsync(user => user.Username == username, cancellationToken);
    }
}
