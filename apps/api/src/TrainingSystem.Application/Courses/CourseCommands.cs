using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Application.Courses;

public sealed class CourseCommands(ICourseStore store)
{
    public Task<CourseEnrollment> EnrollAsync(
        Guid currentUserId,
        Guid courseId,
        CancellationToken cancellationToken = default)
    {
        EnsureIds(currentUserId, courseId);
        return store.EnrollAsync(currentUserId, courseId, cancellationToken);
    }

    public Task<bool> SetFavoriteAsync(
        Guid currentUserId,
        Guid courseId,
        bool isFavorite,
        CancellationToken cancellationToken = default)
    {
        EnsureIds(currentUserId, courseId);
        return store.SetFavoriteAsync(currentUserId, courseId, isFavorite, cancellationToken);
    }

    private static void EnsureIds(Guid currentUserId, Guid courseId)
    {
        if (currentUserId == Guid.Empty)
        {
            throw new ArgumentException("Current user ID is required.", nameof(currentUserId));
        }

        if (courseId == Guid.Empty)
        {
            throw new ArgumentException("Course ID is required.", nameof(courseId));
        }
    }
}
