namespace TrainingSystem.Domain.Organization.Aggregates;

public sealed class User
{
    private User()
    {
    }

    public User(string username, string displayName, string passwordHash)
    {
        if (string.IsNullOrWhiteSpace(username))
        {
            throw new ArgumentException("Username is required.", nameof(username));
        }

        if (username.Length > 64)
        {
            throw new ArgumentOutOfRangeException(nameof(username), "Username cannot exceed 64 characters.");
        }

        if (string.IsNullOrWhiteSpace(displayName))
        {
            throw new ArgumentException("Display name is required.", nameof(displayName));
        }

        if (string.IsNullOrWhiteSpace(passwordHash))
        {
            throw new ArgumentException("Password hash is required.", nameof(passwordHash));
        }

        Id = Guid.NewGuid();
        Username = username.Trim();
        DisplayName = displayName.Trim();
        PasswordHash = passwordHash;
    }

    public Guid Id { get; private set; }

    public string Username { get; private set; } = string.Empty;

    public string DisplayName { get; private set; } = string.Empty;

    public string PasswordHash { get; private set; } = string.Empty;

    public ICollection<UserRole> Roles { get; private set; } = new List<UserRole>();

    public ICollection<UserDepartment> Departments { get; private set; } = new List<UserDepartment>();

    public void ChangeDisplayName(string displayName)
    {
        if (string.IsNullOrWhiteSpace(displayName))
        {
            throw new ArgumentException("Display name is required.", nameof(displayName));
        }

        DisplayName = displayName.Trim();
    }

    public void AssignRole(Role role)
    {
        ArgumentNullException.ThrowIfNull(role);

        if (Roles.Any(assignment => assignment.RoleId == role.Id))
        {
            return;
        }

        var assignment = new UserRole(this, role);
        Roles.Add(assignment);
        role.Users.Add(assignment);
    }

    public void AssignDepartment(Department department)
    {
        ArgumentNullException.ThrowIfNull(department);

        if (Departments.Any(assignment => assignment.DepartmentId == department.Id))
        {
            return;
        }

        var assignment = new UserDepartment(this, department);
        Departments.Add(assignment);
        department.Users.Add(assignment);
    }
}
