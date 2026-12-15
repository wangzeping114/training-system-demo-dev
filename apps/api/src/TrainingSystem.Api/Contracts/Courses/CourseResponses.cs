using TrainingSystem.Application.Courses;
using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Api.Contracts.Courses;

/// <summary>A course card with its current student's state.</summary>
public sealed record CourseSummaryResponse(
    Guid Id,
    string Title,
    string Description,
    string? CoverUrl,
    string Category,
    string Difficulty,
    string InstructorName,
    int DurationMinutes,
    int LearnerCount,
    bool IsFavorite,
    DateTimeOffset CreatedAt,
    string? EnrollmentStatus);

/// <summary>A chapter or its direct child lesson.</summary>
public sealed record CourseChapterResponse(
    Guid Id,
    string Title,
    int SortOrder,
    int DurationMinutes,
    IReadOnlyList<CourseChapterResponse> Children);

/// <summary>A course and its outline for the course detail page.</summary>
public sealed record CourseDetailResponse(
    Guid Id,
    string Title,
    string Description,
    string? CoverUrl,
    string Category,
    string Difficulty,
    string InstructorName,
    int DurationMinutes,
    int LearnerCount,
    bool IsFavorite,
    DateTimeOffset CreatedAt,
    string? EnrollmentStatus,
    IReadOnlyList<CourseChapterResponse> Chapters);

/// <summary>Full category counts and a page of course summaries.</summary>
public sealed record CourseDirectoryResponse(
    IReadOnlyList<CourseSummaryResponse> Items,
    int Page,
    int Size,
    int Total,
    int TotalPages,
    CourseCategoryCountsResponse CategoryCounts);

/// <summary>Counts for the complete course directory by category.</summary>
public sealed record CourseCategoryCountsResponse(int All, int Info, int Software, int Ai);

/// <summary>A page of the selected course collection and all collection counts.</summary>
public sealed record MyCoursesResponse(
    IReadOnlyList<CourseSummaryResponse> Items,
    int Page,
    int Size,
    int Total,
    int TotalPages,
    CourseTabCountsResponse TabCounts);

/// <summary>Counts for the current student's complete course collections.</summary>
public sealed record CourseTabCountsResponse(int Studying, int Completed, int Favorite);

/// <summary>Reports the current student's enrollment state.</summary>
public sealed record CourseEnrollmentResponse(
    Guid CourseId,
    string EnrollmentStatus,
    DateTimeOffset EnrolledAt,
    DateTimeOffset? CompletedAt);

/// <summary>Reports the current student's requested favorite state.</summary>
public sealed record CourseFavoriteResponse(bool IsFavorite);

internal static class CourseResponseMapping
{
    public static CourseSummaryResponse ToResponse(CourseSummary summary)
    {
        return new CourseSummaryResponse(
            summary.Id,
            summary.Title,
            summary.Description,
            summary.CoverImageUrl,
            CategoryLabel(summary.Category),
            DifficultyLabel(summary.Difficulty),
            summary.InstructorName,
            summary.DurationMinutes,
            summary.EnrollmentCount,
            summary.IsFavorite,
            UtcOffset(summary.CreatedAt),
            EnrollmentStatusLabel(summary.EnrollmentStatus));
    }

    public static CourseDetailResponse ToResponse(CourseDetail detail)
    {
        return new CourseDetailResponse(
            detail.Id,
            detail.Title,
            detail.Description,
            detail.CoverImageUrl,
            CategoryLabel(detail.Category),
            DifficultyLabel(detail.Difficulty),
            detail.InstructorName,
            detail.DurationMinutes,
            detail.EnrollmentCount,
            detail.IsFavorite,
            UtcOffset(detail.CreatedAt),
            EnrollmentStatusLabel(detail.EnrollmentStatus),
            detail.Chapters.Select(ToResponse).ToArray());
    }

    public static CourseChapterResponse ToResponse(CourseChapterSummary chapter)
    {
        return new CourseChapterResponse(
            chapter.Id,
            chapter.Title,
            chapter.SortOrder,
            chapter.DurationMinutes,
            chapter.Children.Select(ToResponse).ToArray());
    }

    public static string? EnrollmentStatusLabel(EnrollmentStatus? status)
    {
        return status switch
        {
            EnrollmentStatus.InProgress => "学习中",
            EnrollmentStatus.Completed => "已完成",
            null => null,
            _ => throw new ArgumentOutOfRangeException(nameof(status))
        };
    }

    public static string EnrollmentStatusLabel(EnrollmentStatus status)
    {
        return status switch
        {
            EnrollmentStatus.InProgress => "学习中",
            EnrollmentStatus.Completed => "已完成",
            _ => throw new ArgumentOutOfRangeException(nameof(status))
        };
    }

    public static string CategoryLabel(CourseCategory category)
    {
        return category switch
        {
            CourseCategory.InformationSecurity => "信息安全",
            CourseCategory.SoftwareDevelopment => "软件开发",
            CourseCategory.AiDevelopment => "AI 开发能力",
            _ => throw new ArgumentOutOfRangeException(nameof(category))
        };
    }

    public static string DifficultyLabel(CourseDifficulty difficulty)
    {
        return difficulty switch
        {
            CourseDifficulty.Beginner => "入门",
            CourseDifficulty.Intermediate => "进阶",
            CourseDifficulty.Advanced => "高阶",
            _ => throw new ArgumentOutOfRangeException(nameof(difficulty))
        };
    }

    private static DateTimeOffset UtcOffset(DateTime value)
    {
        return new DateTimeOffset(DateTime.SpecifyKind(value, DateTimeKind.Utc));
    }
}
