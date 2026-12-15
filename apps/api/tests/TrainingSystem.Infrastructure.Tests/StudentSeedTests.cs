using System.Linq.Expressions;
using System.Security.Cryptography;
using TrainingSystem.Application.Abstractions;
using TrainingSystem.Domain.Organization.Aggregates;
using TrainingSystem.Domain.Organization.Repositories;
using TrainingSystem.Infrastructure.Identity;

namespace TrainingSystem.Infrastructure.Tests;

public sealed class StudentSeedTests
{
    [Fact]
    public async Task Initializer_creates_a_student_with_a_verifiable_hash()
    {
        var password = CreateSecret();
        var users = new FakeUserRepository();
        var roles = new FakeRoleRepository();
        var unitOfWork = new FakeUnitOfWork();
        var passwordService = new PasswordHashService();
        var initializer = new StudentAccountInitializer(users, roles, unitOfWork, passwordService);

        await initializer.InitializeAsync(password);

        var created = Assert.Single(users.Users);
        Assert.Equal("student1", created.Username);
        Assert.NotEqual(password, created.PasswordHash);
        Assert.True(passwordService.VerifyPassword(created.PasswordHash, password));
        Assert.Contains(created.Roles, assignment => assignment.Role.Code == "student");
        Assert.Equal(1, unitOfWork.SaveChangesCount);
    }

    [Fact]
    public async Task Initializer_does_not_overwrite_an_existing_student_hash()
    {
        var existing = NewUser();
        var originalHash = existing.PasswordHash;
        var users = new FakeUserRepository(existing);
        var roles = new FakeRoleRepository();
        var unitOfWork = new FakeUnitOfWork();
        var passwordService = new PasswordHashService();
        var initializer = new StudentAccountInitializer(users, roles, unitOfWork, passwordService);

        await initializer.InitializeAsync(null);

        Assert.Equal(originalHash, users.Users.Single().PasswordHash);
        Assert.Equal(0, unitOfWork.SaveChangesCount);
        Assert.Empty(roles.Roles);
    }

    private static User NewUser()
    {
        return new User(
            "student1",
            "测试学员",
            Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)));
    }

    private static string CreateSecret()
    {
        return Convert.ToBase64String(RandomNumberGenerator.GetBytes(24));
    }

    private sealed class FakeUnitOfWork : IUnitOfWork
    {
        public int SaveChangesCount { get; private set; }

        public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            SaveChangesCount++;
            return Task.FromResult(1);
        }

        public Task<IUnitOfWorkTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default)
        {
            throw new NotSupportedException();
        }
    }

    private sealed class FakeUserRepository(params User[] users) : IUserRepository
    {
        public List<User> Users { get; } = [.. users];

        public Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(Users.FirstOrDefault(user => user.Username == username));
        }

        public Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(Users.FirstOrDefault(user => user.Id == id));
        }

        public Task<IReadOnlyList<User>> GetPageAsync(
            Expression<Func<User, bool>> predicate,
            Expression<Func<User, object>> orderBy,
            bool descending,
            int skip,
            int take,
            CancellationToken cancellationToken = default)
        {
            var query = Users.AsQueryable().Where(predicate);
            query = descending ? query.OrderByDescending(orderBy) : query.OrderBy(orderBy);
            return Task.FromResult<IReadOnlyList<User>>(query.Skip(skip).Take(take).ToList());
        }

        public Task<int> CountAsync(Expression<Func<User, bool>> predicate, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(Users.AsQueryable().Count(predicate));
        }

        public void Add(User entity) => Users.Add(entity);

        public void Update(User entity)
        {
        }

        public void Remove(User entity) => Users.Remove(entity);
    }

    private sealed class FakeRoleRepository : IRoleRepository
    {
        public List<Role> Roles { get; } = [];

        public Task<Role?> GetByCodeAsync(string code, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(Roles.FirstOrDefault(role => role.Code == code));
        }

        public void Add(Role role) => Roles.Add(role);
    }
}
