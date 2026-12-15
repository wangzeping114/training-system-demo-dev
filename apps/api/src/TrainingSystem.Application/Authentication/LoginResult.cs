namespace TrainingSystem.Application.Authentication;

public enum LoginFailure
{
    InvalidCredentials
}

public sealed record AuthenticatedUser(Guid Id, string DisplayName, IReadOnlyList<string> Roles);

public sealed record LoginResult(AuthenticatedUser? User, LoginFailure? Failure)
{
    public bool Succeeded => User is not null;

    public static LoginResult Success(AuthenticatedUser user)
    {
        return new LoginResult(user, null);
    }

    public static LoginResult InvalidCredentials()
    {
        return new LoginResult(null, LoginFailure.InvalidCredentials);
    }
}
