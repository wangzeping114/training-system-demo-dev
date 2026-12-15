namespace TrainingSystem.Domain.Organization.Aggregates;

public sealed class Department
{
    private Department()
    {
    }

    public Department(string name, Department? parent = null)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ArgumentException("Department name is required.", nameof(name));
        }

        Id = Guid.NewGuid();
        Name = name.Trim();
        Parent = parent;
        ParentId = parent?.Id;
        parent?.Children.Add(this);
    }

    public Guid Id { get; private set; }

    public string Name { get; private set; } = string.Empty;

    public Guid? ParentId { get; private set; }

    public Department? Parent { get; private set; }

    public ICollection<Department> Children { get; private set; } = new List<Department>();

    public ICollection<UserDepartment> Users { get; private set; } = new List<UserDepartment>();
}
