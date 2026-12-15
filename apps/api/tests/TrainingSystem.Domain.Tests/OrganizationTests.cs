using System.Security.Cryptography;
using TrainingSystem.Domain.Organization.Aggregates;

namespace TrainingSystem.Domain.Tests;

public sealed class OrganizationTests
{
    [Fact]
    public void User_can_be_assigned_the_student_role()
    {
        var studentRole = new Role("student", "学员");
        var user = NewUser();

        user.AssignRole(studentRole);

        Assert.Contains(user.Roles, assignment => assignment.Role == studentRole);
    }

    [Fact]
    public void User_can_be_assigned_to_multiple_departments()
    {
        var firstDepartment = new Department("第一部门");
        var secondDepartment = new Department("第二部门");
        var user = NewUser();

        user.AssignDepartment(firstDepartment);
        user.AssignDepartment(secondDepartment);

        Assert.Collection(
            user.Departments,
            assignment => Assert.Same(firstDepartment, assignment.Department),
            assignment => Assert.Same(secondDepartment, assignment.Department));
    }

    [Fact]
    public void Department_can_represent_multiple_hierarchy_levels()
    {
        var root = new Department("总部");
        var division = new Department("分部", root);
        var team = new Department("培训组", division);

        Assert.Same(root, division.Parent);
        Assert.Same(division, team.Parent);
    }

    private static User NewUser()
    {
        var hash = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
        return new User("student1", "测试学员", hash);
    }
}
