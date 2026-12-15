using TrainingSystem.Domain.Organization.Aggregates;
using TrainingSystem.Domain.Organization.Repositories;
using TrainingSystem.Infrastructure.Persistence;

namespace TrainingSystem.Infrastructure.Repositories;

public sealed class DepartmentRepository(TrainingDbContext dbContext)
    : EfRepository<Department>(dbContext), IDepartmentRepository
{
}
