using Microsoft.EntityFrameworkCore;
using TrainingSystem.Domain.Courses;
using TrainingSystem.Domain.Organization.Aggregates;

namespace TrainingSystem.Infrastructure.Persistence;

public sealed class TrainingDbContext(DbContextOptions<TrainingDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();

    public DbSet<Role> Roles => Set<Role>();

    public DbSet<Department> Departments => Set<Department>();

    public DbSet<UserRole> UserRoles => Set<UserRole>();

    public DbSet<UserDepartment> UserDepartments => Set<UserDepartment>();

    public DbSet<Course> Courses => Set<Course>();

    public DbSet<CourseChapter> CourseChapters => Set<CourseChapter>();

    public DbSet<CourseEnrollment> CourseEnrollments => Set<CourseEnrollment>();

    public DbSet<CourseFavorite> CourseFavorites => Set<CourseFavorite>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("Users");
            entity.HasKey(user => user.Id);
            entity.Property(user => user.Username).HasMaxLength(64).IsRequired();
            entity.Property(user => user.DisplayName).HasMaxLength(128).IsRequired();
            entity.Property(user => user.PasswordHash).HasMaxLength(512).IsRequired();
            entity.HasIndex(user => user.Username).IsUnique();
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.ToTable("Roles");
            entity.HasKey(role => role.Id);
            entity.Property(role => role.Code).HasMaxLength(64).IsRequired();
            entity.Property(role => role.Name).HasMaxLength(128).IsRequired();
            entity.HasIndex(role => role.Code).IsUnique();
        });

        modelBuilder.Entity<Department>(entity =>
        {
            entity.ToTable("Departments");
            entity.HasKey(department => department.Id);
            entity.Property(department => department.Name).HasMaxLength(128).IsRequired();
            entity.HasOne(department => department.Parent)
                .WithMany(department => department.Children)
                .HasForeignKey(department => department.ParentId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.ToTable("UserRoles");
            entity.HasKey(assignment => new { assignment.UserId, assignment.RoleId });
            entity.HasOne(assignment => assignment.User)
                .WithMany(user => user.Roles)
                .HasForeignKey(assignment => assignment.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(assignment => assignment.Role)
                .WithMany(role => role.Users)
                .HasForeignKey(assignment => assignment.RoleId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<UserDepartment>(entity =>
        {
            entity.ToTable("UserDepartments");
            entity.HasKey(assignment => new { assignment.UserId, assignment.DepartmentId });
            entity.HasOne(assignment => assignment.User)
                .WithMany(user => user.Departments)
                .HasForeignKey(assignment => assignment.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(assignment => assignment.Department)
                .WithMany(department => department.Users)
                .HasForeignKey(assignment => assignment.DepartmentId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.ApplyConfiguration(new CourseConfiguration());
        modelBuilder.ApplyConfiguration(new CourseChapterConfiguration());
        modelBuilder.ApplyConfiguration(new CourseEnrollmentConfiguration());
        modelBuilder.ApplyConfiguration(new CourseFavoriteConfiguration());
    }
}
