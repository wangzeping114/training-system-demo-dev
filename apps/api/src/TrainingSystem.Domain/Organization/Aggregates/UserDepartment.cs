namespace TrainingSystem.Domain.Organization.Aggregates;

public sealed class UserDepartment
{
    private UserDepartment()
    {
    }

    internal UserDepartment(User user, Department department)
    {
        User = user;
        UserId = user.Id;
        Department = department;
        DepartmentId = department.Id;
    }

    public Guid UserId { get; private set; }

    public User User { get; private set; } = null!;

    public Guid DepartmentId { get; private set; }

    public Department Department { get; private set; } = null!;
}
