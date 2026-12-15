using TrainingSystem.Domain.Organization.Aggregates;

namespace TrainingSystem.Domain.Organization.Repositories;

public interface IUserRepository : IRepository<User>
{
    Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default);
}
