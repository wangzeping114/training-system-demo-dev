using TrainingSystem.Application.Abstractions;
using TrainingSystem.Domain.Organization.Aggregates;
using TrainingSystem.Domain.Organization.Repositories;

namespace TrainingSystem.Infrastructure.Identity;

public sealed class StudentAccountInitializer(
    IUserRepository users,
    IRoleRepository roles,
    IUnitOfWork unitOfWork,
    IPasswordHashService passwords)
{
    private const string Username = "student1";
    private const string StudentRoleCode = "student";

    public async Task<bool> InitializeAsync(
        string? password,
        CancellationToken cancellationToken = default)
    {
        if (await users.GetByUsernameAsync(Username, cancellationToken) is not null)
        {
            return false;
        }

        if (string.IsNullOrEmpty(password) || password.Length < 6)
        {
            throw new InvalidOperationException(
                "A student account password of at least 6 characters must be provided through local private configuration.");
        }

        var role = await roles.GetByCodeAsync(StudentRoleCode, cancellationToken);
        if (role is null)
        {
            role = new Role(StudentRoleCode, "学员");
            roles.Add(role);
        }

        var user = new User(Username, "学员", passwords.HashPassword(password));
        user.AssignRole(role);
        users.Add(user);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }
}
