using System.Security.Cryptography;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using TrainingSystem.Application.Authentication;
using TrainingSystem.Domain.Organization.Aggregates;
using TrainingSystem.Domain.Organization.Repositories;
using TrainingSystem.Infrastructure.Identity;
using TrainingSystem.Infrastructure.Persistence;
using TrainingSystem.Infrastructure.Repositories;

namespace TrainingSystem.Infrastructure.Tests;

public sealed class SqlServerPersistenceTests
{
    [SqlServerFact]
    public async Task Login_loads_persisted_role_codes_in_a_fresh_context()
    {
        var options = new DbContextOptionsBuilder<TrainingDbContext>()
            .UseSqlServer(GetTestConnectionString(), sqlServer => sqlServer.UseCompatibilityLevel(150))
            .Options;
        await using var db = new TrainingDbContext(options);
        await using var transaction = await db.Database.BeginTransactionAsync();
        var password = Convert.ToBase64String(RandomNumberGenerator.GetBytes(24));
        var passwordService = new PasswordHashService();
        var user = new User($"test-{Guid.NewGuid():N}", "测试用户", passwordService.HashPassword(password));
        var roleCode = $"test-{Guid.NewGuid():N}";
        user.AssignRole(new Role(roleCode, "测试角色"));
        db.Users.Add(user);
        await db.SaveChangesAsync();
        db.ChangeTracker.Clear();

        var login = new LoginService(new UserRepository(db), passwordService);
        var result = await login.LoginAsync(user.Username, password);

        Assert.True(result.Succeeded);
        Assert.Equal([roleCode], result.User?.Roles);
        await transaction.RollbackAsync();
    }

    [SqlServerFact]
    public async Task Migration_persists_user_role_department_and_hierarchy_relationships()
    {
        await using var db = await CreateDbContextAsync();
        await using var transaction = await db.Database.BeginTransactionAsync();

        var root = new Department($"root-{Guid.NewGuid():N}");
        var child = new Department($"child-{Guid.NewGuid():N}", root);
        var role = new Role("student", "学员");
        var user = NewUser();
        user.AssignRole(role);
        user.AssignDepartment(child);

        db.AddRange(root, child, role, user);
        await db.SaveChangesAsync();

        var loadedUser = await db.Users
            .Include(candidate => candidate.Roles)
            .ThenInclude(assignment => assignment.Role)
            .Include(candidate => candidate.Departments)
            .ThenInclude(assignment => assignment.Department)
            .ThenInclude(department => department.Parent)
            .SingleAsync(candidate => candidate.Id == user.Id);

        var loadedAssignment = Assert.Single(loadedUser.Roles);
        Assert.Equal("student", loadedAssignment.Role.Code);
        var loadedDepartment = Assert.Single(loadedUser.Departments).Department;
        Assert.Equal(child.Name, loadedDepartment.Name);
        Assert.Equal(root.Name, loadedDepartment.Parent?.Name);

        await transaction.RollbackAsync();
    }

    [SqlServerFact]
    public async Task User_repository_supports_crud_combined_filters_sorting_and_paging()
    {
        await using var db = await CreateDbContextAsync();
        await using var transaction = await db.Database.BeginTransactionAsync();
        IUserRepository repository = new UserRepository(db);
        var unitOfWork = new UnitOfWork(db);
        var prefix = $"test-{Guid.NewGuid():N}";
        var first = NewUser($"{prefix}-a", "候选 A");
        var second = NewUser($"{prefix}-b", "候选 B");
        var excluded = NewUser($"{prefix}-c", "其他");

        repository.Add(first);
        repository.Add(second);
        repository.Add(excluded);
        await unitOfWork.SaveChangesAsync();

        var page = await repository.GetPageAsync(
            user => user.Username.StartsWith(prefix) && user.DisplayName.StartsWith("候选"),
            user => user.DisplayName,
            descending: false,
            skip: 1,
            take: 1);
        var count = await repository.CountAsync(
            user => user.Username.StartsWith(prefix) && user.DisplayName.StartsWith("候选"));

        Assert.Equal(2, count);
        Assert.Equal("候选 B", Assert.Single(page).DisplayName);
        Assert.Equal("候选 A", (await repository.GetByUsernameAsync(first.Username))?.DisplayName);

        var loaded = await repository.GetByIdAsync(second.Id)
            ?? throw new InvalidOperationException("The inserted test user could not be loaded.");
        loaded.ChangeDisplayName("更新后的名称");
        repository.Update(loaded);
        await unitOfWork.SaveChangesAsync();
        Assert.Equal("更新后的名称", (await repository.GetByIdAsync(second.Id))?.DisplayName);

        repository.Remove(excluded);
        await unitOfWork.SaveChangesAsync();
        Assert.True(await repository.GetByIdAsync(excluded.Id) is null);

        await transaction.RollbackAsync();
    }

    [SqlServerFact]
    public async Task Unit_of_work_commits_and_rolls_back_a_group_of_changes()
    {
        await using var db = await CreateDbContextAsync();
        IUserRepository repository = new UserRepository(db);
        var unitOfWork = new UnitOfWork(db);
        var committed = NewUser();
        var rolledBack = NewUser();

        await using (var transaction = await unitOfWork.BeginTransactionAsync())
        {
            repository.Add(committed);
            await unitOfWork.SaveChangesAsync();
            await transaction.CommitAsync();
        }

        Assert.True(await repository.GetByIdAsync(committed.Id) is not null);

        await using (var transaction = await unitOfWork.BeginTransactionAsync())
        {
            repository.Add(rolledBack);
            await unitOfWork.SaveChangesAsync();
            await transaction.RollbackAsync();
        }

        await using var verificationDb = await CreateDbContextAsync();
        IUserRepository verificationRepository = new UserRepository(verificationDb);
        Assert.True(await verificationRepository.GetByIdAsync(committed.Id) is not null);
        Assert.True(await verificationRepository.GetByIdAsync(rolledBack.Id) is null);

        repository.Remove(committed);
        await unitOfWork.SaveChangesAsync();

        await using var cleanupVerificationDb = await CreateDbContextAsync();
        IUserRepository cleanupVerificationRepository = new UserRepository(cleanupVerificationDb);
        Assert.True(await cleanupVerificationRepository.GetByIdAsync(committed.Id) is null);
    }

    private static User NewUser(string? username = null, string displayName = "测试用户")
    {
        var hash = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
        return new User(username ?? $"test-{Guid.NewGuid():N}", displayName, hash);
    }

    private static async Task<TrainingDbContext> CreateDbContextAsync()
    {
        var connectionString = GetTestConnectionString();
        var options = new DbContextOptionsBuilder<TrainingDbContext>()
            .UseSqlServer(connectionString, sqlServer => sqlServer.UseCompatibilityLevel(150))
            .Options;
        var db = new TrainingDbContext(options);
        await db.Database.MigrateAsync();
        return db;
    }

    private static string GetTestConnectionString()
    {
        var value = Environment.GetEnvironmentVariable("TRAININGSYSTEM_TEST_CONNECTION_STRING");
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new InvalidOperationException(
                "Set TRAININGSYSTEM_TEST_CONNECTION_STRING to the authorized isolated TrainingDB connection.");
        }

        var connection = new SqlConnectionStringBuilder(value);
        if (!string.Equals(connection.InitialCatalog, "TrainingDB", StringComparison.OrdinalIgnoreCase)
            || !connection.IntegratedSecurity
            || !string.IsNullOrEmpty(connection.Password))
        {
            throw new InvalidOperationException(
                "SQL Server tests require Windows Integrated Authentication and the TrainingDB database.");
        }

        return connection.ConnectionString;
    }

    private sealed class SqlServerFactAttribute : FactAttribute
    {
        public SqlServerFactAttribute()
        {
            if (string.IsNullOrWhiteSpace(
                    Environment.GetEnvironmentVariable("TRAININGSYSTEM_TEST_CONNECTION_STRING")))
            {
                Skip = "SQL Server integration tests require TRAININGSYSTEM_TEST_CONNECTION_STRING.";
            }
        }
    }
}
