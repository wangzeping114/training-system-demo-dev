using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace TrainingSystem.Infrastructure.Persistence;

public sealed class TrainingDbContextFactory : IDesignTimeDbContextFactory<TrainingDbContext>
{
    public TrainingDbContext CreateDbContext(string[] args)
    {
        var connectionString =
            Environment.GetEnvironmentVariable("ConnectionStrings__TrainingSystem")
            ?? throw new InvalidOperationException(
                "Set ConnectionStrings__TrainingSystem in the local environment to use EF design-time tools.");

        var options = new DbContextOptionsBuilder<TrainingDbContext>()
            .UseSqlServer(connectionString, sqlServer => sqlServer.UseCompatibilityLevel(150))
            .Options;

        return new TrainingDbContext(options);
    }
}
