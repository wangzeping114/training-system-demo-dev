using TrainingSystem.Domain.Organization.Aggregates;

namespace TrainingSystem.Domain.Organization.Repositories;

public interface IRoleRepository
{
    Task<Role?> GetByCodeAsync(string code, CancellationToken cancellationToken = default);

    void Add(Role role);
}
