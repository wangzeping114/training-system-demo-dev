namespace TrainingSystem.Domain.Courses;

public sealed class CourseEnrollment
{
    private CourseEnrollment()
    {
    }

    public CourseEnrollment(Guid userId, Guid courseId, DateTime? enrolledAt = null)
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
        EnrolledAt = enrolledAt ?? DateTime.UtcNow;
        Status = EnrollmentStatus.InProgress;
    }

    public Guid Id { get; private set; }

    public Guid UserId { get; private set; }

    public Guid CourseId { get; private set; }

    public DateTime EnrolledAt { get; private set; }

    public DateTime? CompletedAt { get; private set; }

    public EnrollmentStatus Status { get; private set; }

    public void Enroll()
    {
        if (Status == EnrollmentStatus.Completed)
        {
            return;
        }

        Status = EnrollmentStatus.InProgress;
        CompletedAt = null;
    }

    public void MarkCompleted(DateTime completedAt)
    {
        if (Status == EnrollmentStatus.Completed)
        {
            return;
        }

        Status = EnrollmentStatus.Completed;
        CompletedAt = completedAt;
    }
}
