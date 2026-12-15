using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Application.Courses;

public interface ICourseStore
{
    Task<CourseDirectoryResult> GetDirectoryAsync(
        Guid currentUserId,
        CourseDirectoryQuery query,
        CancellationToken cancellationToken = default);

    Task<CourseDetail?> GetDetailAsync(
        Guid currentUserId,
        Guid courseId,
        CancellationToken cancellationToken = default);

    Task<MyCoursesResult> GetMyCoursesAsync(
        Guid currentUserId,
        MyCoursesQuery query,
        CancellationToken cancellationToken = default);

    Task<CourseEnrollment> EnrollAsync(
        Guid currentUserId,
        Guid courseId,
        CancellationToken cancellationToken = default);

    Task<bool> SetFavoriteAsync(
        Guid currentUserId,
        Guid courseId,
        bool isFavorite,
        CancellationToken cancellationToken = default);
}
