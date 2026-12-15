using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Application.Courses;

public enum CourseSortOrder
{
    Newest,
    Popular,
}

public enum CourseCollectionTab
{
    InProgress,
    Completed,
    Favorites,
}

public sealed record CourseDirectoryQuery(
    string? Keyword = null,
    CourseCategory? Category = null,
    CourseDifficulty? Difficulty = null,
    CourseSortOrder Sort = CourseSortOrder.Newest,
    int Page = 1,
    int Size = 12);

public sealed record MyCoursesQuery(
    CourseCollectionTab Tab,
    int Page = 1,
    int Size = 12,
    string? Keyword = null);

public sealed record CourseSummary(
    Guid Id,
    string Title,
    string Description,
    string? CoverImageUrl,
    string InstructorName,
    CourseCategory Category,
    CourseDifficulty Difficulty,
    int DurationMinutes,
    int EnrollmentCount,
    EnrollmentStatus? EnrollmentStatus,
    bool IsFavorite,
    DateTime CreatedAt);

public sealed record CourseChapterSummary(
    Guid Id,
    string Title,
    int SortOrder,
    int DurationMinutes,
    IReadOnlyList<CourseChapterSummary> Children);

public sealed record CourseDetail(
    Guid Id,
    string Title,
    string Description,
    string? CoverImageUrl,
    string InstructorName,
    CourseCategory Category,
    CourseDifficulty Difficulty,
    DateTime CreatedAt,
    int DurationMinutes,
    int EnrollmentCount,
    EnrollmentStatus? EnrollmentStatus,
    bool IsFavorite,
    IReadOnlyList<CourseChapterSummary> Chapters);

public sealed record CourseCategoryCounts(
    int All,
    int InformationSecurity,
    int SoftwareDevelopment,
    int AiDevelopment);

public sealed record CourseTabCounts(int InProgress, int Completed, int Favorites);

public sealed record CourseDirectoryResult(
    IReadOnlyList<CourseSummary> Items,
    int Page,
    int Size,
    int Total,
    int TotalPages,
    CourseCategoryCounts CategoryCounts);

public sealed record MyCoursesResult(
    IReadOnlyList<CourseSummary> Items,
    int Page,
    int Size,
    int Total,
    int TotalPages,
    CourseTabCounts TabCounts);
