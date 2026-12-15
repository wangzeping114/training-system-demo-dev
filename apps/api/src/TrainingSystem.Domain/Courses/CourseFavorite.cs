namespace TrainingSystem.Domain.Courses;

public sealed class CourseFavorite
{
    private CourseFavorite()
    {
    }

    public CourseFavorite(Guid userId, Guid courseId)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("User ID is required.", nameof(userId));
        }

        if (courseId == Guid.Empty)
        {
            throw new ArgumentException("Course ID is required.", nameof(courseId));
        }

        Id = Guid.NewGuid();
        UserId = userId;
        CourseId = courseId;
        CreatedAt = DateTime.UtcNow;
    }

    public Guid Id { get; private set; }

    public Guid UserId { get; private set; }

    public Guid CourseId { get; private set; }

    public DateTime CreatedAt { get; private set; }
}
