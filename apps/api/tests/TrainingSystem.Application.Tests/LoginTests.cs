using System.Linq.Expressions;
using System.Security.Cryptography;
using TrainingSystem.Domain.Organization.Aggregates;
using TrainingSystem.Domain.Organization.Repositories;
using TrainingSystem.Application.Abstractions;
using TrainingSystem.Application.Authentication;

namespace TrainingSystem.Application.Tests;

public sealed class LoginTests
{
    [Fact]
    public async Task Valid_credentials_return_the_current_student_identity()
    {
        var password = CreateSecret();
        var user = NewUser();
        user.AssignRole(new Role("student", "学员"));
        var repository = new FakeUserRepository(user);
        var passwordService = new FakePasswordHashService(user.PasswordHash, password);
        var service = new LoginService(repository, passwordService);

        var result = await service.LoginAsync(user.Username, password);

        Assert.True(result.Succeeded);
        Assert.Equal(user.Id, result.User?.Id);
        Assert.Equal(user.DisplayName, result.User?.DisplayName);
        Assert.Equal(["student"], result.User?.Roles);
    }

    [Fact]
    public async Task Unknown_username_and_incorrect_password_have_the_same_failure()
    {
        var password = CreateSecret();
        var user = NewUser();
        var repository = new FakeUserRepository(user);
        var passwordService = new FakePasswordHashService(user.PasswordHash, password);
        var service = new LoginService(repository, passwordService);

        var incorrectPassword = await service.LoginAsync(user.Username, CreateSecret());
        var unknownUsername = await service.LoginAsync("missing-user", password);

        Assert.Equal(LoginFailure.InvalidCredentials, incorrectPassword.Failure);
        Assert.Equal(incorrectPassword.Failure, unknownUsername.Failure);
        Assert.False(incorrectPassword.Succeeded);
        Assert.False(unknownUsername.Succeeded);
    }

    private static User NewUser()
    {
        var hash = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
        return new User("student1", "测试学员", hash);
    }

    private static string CreateSecret()
    {
        return Convert.ToBase64String(RandomNumberGenerator.GetBytes(24));
    }

    private sealed class FakePasswordHashService(string passwordHash, string validPassword)
        : IPasswordHashService
    {
        public string HashPassword(string password)
        {
            return passwordHash;
        }

        public bool VerifyPassword(string actualHash, string password)
        {
            return actualHash == passwordHash && password == validPassword;
        }
    }

    private sealed class FakeUserRepository(params User[] users) : IUserRepository
    {
        private readonly List<User> _users = [.. users];

        public Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_users.FirstOrDefault(user => user.Username == username));
        }

        public Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_users.FirstOrDefault(user => user.Id == id));
        }

        public Task<IReadOnlyList<User>> GetPageAsync(
            Expression<Func<User, bool>> predicate,
            Expression<Func<User, object>> orderBy,
            bool descending,
            int skip,
            int take,
            CancellationToken cancellationToken = default)
        {
            var query = _users.AsQueryable().Where(predicate);
            query = descending ? query.OrderByDescending(orderBy) : query.OrderBy(orderBy);
            return Task.FromResult<IReadOnlyList<User>>(query.Skip(skip).Take(take).ToList());
        }

        public Task<int> CountAsync(Expression<Func<User, bool>> predicate, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_users.AsQueryable().Count(predicate));
        }

        public void Add(User entity) => _users.Add(entity);

        public void Update(User entity)
        {
        }

        public void Remove(User entity) => _users.Remove(entity);
    }
}
