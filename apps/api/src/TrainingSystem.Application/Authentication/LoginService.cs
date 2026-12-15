using TrainingSystem.Application.Abstractions;
using TrainingSystem.Domain.Organization.Repositories;

namespace TrainingSystem.Application.Authentication;

public sealed class LoginService(IUserRepository users, IPasswordHashService passwords)
{
    public async Task<LoginResult> LoginAsync(
        string username,
        string password,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrEmpty(password))
        {
            return LoginResult.InvalidCredentials();
        }

        var user = await users.GetByUsernameAsync(username, cancellationToken);
        if (user is null || !passwords.VerifyPassword(user.PasswordHash, password))
        {
            return LoginResult.InvalidCredentials();
        }

        var roles = user.Roles
            .Select(assignment => assignment.Role.Code)
            .Distinct(StringComparer.Ordinal)
            .Order(StringComparer.Ordinal)
            .ToArray();

        return LoginResult.Success(new AuthenticatedUser(user.Id, user.DisplayName, roles));
    }
}
