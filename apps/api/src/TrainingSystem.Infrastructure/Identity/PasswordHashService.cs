using Microsoft.AspNetCore.Identity;
using TrainingSystem.Application.Abstractions;

namespace TrainingSystem.Infrastructure.Identity;

public sealed class PasswordHashService : IPasswordHashService
{
    private const string HasherContext = "TrainingSystem";
    private readonly PasswordHasher<string> _hasher = new();

    public string HashPassword(string password)
    {
        ArgumentException.ThrowIfNullOrEmpty(password);
        return _hasher.HashPassword(HasherContext, password);
    }

    public bool VerifyPassword(string passwordHash, string password)
    {
        ArgumentException.ThrowIfNullOrEmpty(passwordHash);
        ArgumentException.ThrowIfNullOrEmpty(password);

        var result = _hasher.VerifyHashedPassword(HasherContext, passwordHash, password);
        return result is PasswordVerificationResult.Success or PasswordVerificationResult.SuccessRehashNeeded;
    }
}
