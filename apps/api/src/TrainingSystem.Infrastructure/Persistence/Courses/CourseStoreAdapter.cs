using TrainingSystem.Application.Courses;
using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Infrastructure.Persistence.Courses;

public sealed class CourseStoreAdapter(
    CourseQueryStore queryStore,
    CourseCommandStore commandStore) : ICourseStore
{
    public Task<CourseDirectoryResult> GetDirectoryAsync(
        Guid currentUserId,
        CourseDirectoryQuery query,
        CancellationToken cancellationToken = default)
    {
        return queryStore.GetDirectoryAsync(currentUserId, query, cancellationToken);
    }

    public Task<CourseDetail?> GetDetailAsync(
        Guid currentUserId,
        Guid courseId,
        CancellationToken cancellationToken = default)
    {
        return queryStore.GetDetailAsync(currentUserId, courseId, cancellationToken);
    }

    public Task<MyCoursesResult> GetMyCoursesAsync(
        Guid currentUserId,
        MyCoursesQuery query,
        CancellationToken cancellationToken = default)
    {
        return queryStore.GetMyCoursesAsync(currentUserId, query, cancellationToken);
    }

    public Task<CourseEnrollment> EnrollAsync(
        Guid currentUserId,
        Guid courseId,
        CancellationToken cancellationToken = default)
    {
        return commandStore.EnrollAsync(currentUserId, courseId, cancellationToken);
    }

    public Task<bool> SetFavoriteAsync(
        Guid currentUserId,
        Guid courseId,
        bool isFavorite,
        CancellationToken cancellationToken = default)
    {
        return commandStore.SetFavoriteAsync(currentUserId, courseId, isFavorite, cancellationToken);
    }
}
