using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TrainingSystem.Domain.Courses;
using TrainingSystem.Domain.Organization.Aggregates;

namespace TrainingSystem.Infrastructure.Persistence;

internal sealed class CourseConfiguration : IEntityTypeConfiguration<Course>
{
    public void Configure(EntityTypeBuilder<Course> entity)
    {
        entity.ToTable("Courses");
        entity.HasKey(course => course.Id);
        entity.Property(course => course.Title).HasMaxLength(200).IsRequired();
        entity.Property(course => course.Description).HasMaxLength(1000).IsRequired();
        entity.Property(course => course.CoverImageUrl).HasMaxLength(512);
        entity.Property(course => course.InstructorName).HasMaxLength(128).IsRequired();
        entity.Property(course => course.Category).HasConversion<byte>().HasColumnType("tinyint");
        entity.Property(course => course.Difficulty).HasConversion<byte>().HasColumnType("tinyint");
        entity.Property(course => course.CreatedAt).HasColumnType("datetime2");
        entity.Property(course => course.DurationMinutes).IsRequired();
        entity.HasIndex(course => course.Category);
        entity.HasIndex(course => course.Difficulty);
        entity.HasIndex(course => course.CreatedAt);
    }
}

internal sealed class CourseChapterConfiguration : IEntityTypeConfiguration<CourseChapter>
{
    public void Configure(EntityTypeBuilder<CourseChapter> entity)
    {
        entity.ToTable("CourseChapters");
        entity.HasKey(chapter => chapter.Id);
        entity.Property(chapter => chapter.Title).HasMaxLength(200).IsRequired();
        entity.Property(chapter => chapter.DurationMinutes).IsRequired();
        entity.HasAlternateKey(chapter => new { chapter.CourseId, chapter.Id });
        entity.HasOne(chapter => chapter.Course)
            .WithMany(course => course.Chapters)
            .HasForeignKey(chapter => chapter.CourseId)
            .OnDelete(DeleteBehavior.Cascade);
        entity.HasOne(chapter => chapter.Parent)
            .WithMany(chapter => chapter.Children)
            .HasForeignKey(chapter => new { chapter.CourseId, chapter.ParentId })
            .HasPrincipalKey(chapter => new { chapter.CourseId, chapter.Id })
            .OnDelete(DeleteBehavior.Restrict);
        entity.HasIndex(chapter => new { chapter.CourseId, chapter.ParentId, chapter.SortOrder, chapter.Id });
    }
}

internal sealed class CourseEnrollmentConfiguration : IEntityTypeConfiguration<CourseEnrollment>
{
    public void Configure(EntityTypeBuilder<CourseEnrollment> entity)
    {
        entity.ToTable("CourseEnrollments");
        entity.HasKey(enrollment => enrollment.Id);
        entity.Property(enrollment => enrollment.EnrolledAt).HasColumnType("datetime2");
        entity.Property(enrollment => enrollment.CompletedAt).HasColumnType("datetime2");
        entity.Property(enrollment => enrollment.Status).HasConversion<byte>().HasColumnType("tinyint");
        entity.HasIndex(enrollment => new { enrollment.UserId, enrollment.CourseId }).IsUnique();
        entity.HasIndex(enrollment => enrollment.CourseId);
        entity.HasOne<User>()
            .WithMany()
            .HasForeignKey(enrollment => enrollment.UserId)
            .OnDelete(DeleteBehavior.Cascade);
        entity.HasOne<Course>()
            .WithMany()
            .HasForeignKey(enrollment => enrollment.CourseId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

internal sealed class CourseFavoriteConfiguration : IEntityTypeConfiguration<CourseFavorite>
{
    public void Configure(EntityTypeBuilder<CourseFavorite> entity)
    {
        entity.ToTable("CourseFavorites");
        entity.HasKey(favorite => favorite.Id);
        entity.Property(favorite => favorite.CreatedAt).HasColumnType("datetime2");
        entity.HasIndex(favorite => new { favorite.UserId, favorite.CourseId }).IsUnique();
        entity.HasIndex(favorite => favorite.CourseId);
        entity.HasOne<User>()
            .WithMany()
            .HasForeignKey(favorite => favorite.UserId)
            .OnDelete(DeleteBehavior.Cascade);
        entity.HasOne<Course>()
            .WithMany()
            .HasForeignKey(favorite => favorite.CourseId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
