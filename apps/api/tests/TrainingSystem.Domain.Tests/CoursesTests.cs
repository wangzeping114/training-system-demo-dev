using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Domain.Tests;

public sealed class CoursesTests
{
    [Fact]
    public void Course_chapters_allow_only_two_levels_within_the_same_course()
    {
        var course = NewCourse();
        var chapter = new CourseChapter(course, "第一章", 1, 20);
        var lesson = new CourseChapter(course, "第一节", 1, 20, chapter);
        var otherCourseChapter = new CourseChapter(NewCourse(), "其他课程章节", 1, 10);

        Assert.Same(course, chapter.Course);
        Assert.Same(chapter, lesson.Parent);
        Assert.Equal(course.Id, lesson.CourseId);
        Assert.Throws<ArgumentException>(
            () => new CourseChapter(course, "跨课程子节", 2, 10, otherCourseChapter));
        Assert.Throws<ArgumentException>(
            () => new CourseChapter(course, "第三层", 1, 5, lesson));
    }

    [Theory]
    [InlineData(-1)]
    public void Course_duration_cannot_be_negative(int durationMinutes)
    {
        Assert.Throws<ArgumentOutOfRangeException>(
            () => NewCourse(durationMinutes: durationMinutes));
    }

    [Theory]
    [InlineData(-1)]
    public void Chapter_duration_cannot_be_negative(int durationMinutes)
    {
        Assert.Throws<ArgumentOutOfRangeException>(
            () => new CourseChapter(NewCourse(), "第一章", 1, durationMinutes));
    }

    [Fact]
    public void Reenrolling_does_not_reset_a_completed_enrollment()
    {
        var enrollment = new CourseEnrollment(Guid.NewGuid(), Guid.NewGuid());
        var completedAt = new DateTime(2026, 12, 1, 8, 30, 0, DateTimeKind.Utc);

        enrollment.MarkCompleted(completedAt);
        enrollment.Enroll();

        Assert.Equal(EnrollmentStatus.Completed, enrollment.Status);
        Assert.Equal(completedAt, enrollment.CompletedAt);
    }

    [Fact]
    public void A_course_can_be_favorited_without_an_enrollment()
    {
        var userId = Guid.NewGuid();
        var courseId = Guid.NewGuid();
        var favorite = new CourseFavorite(userId, courseId);

        Assert.Equal(userId, favorite.UserId);
        Assert.Equal(courseId, favorite.CourseId);
    }

    private static Course NewCourse(int durationMinutes = 30)
    {
        return new Course(
            "课程名称",
            "课程简介",
            null,
            "合成讲师",
            CourseCategory.InformationSecurity,
            CourseDifficulty.Beginner,
            new DateTime(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc),
            durationMinutes);
    }
}
