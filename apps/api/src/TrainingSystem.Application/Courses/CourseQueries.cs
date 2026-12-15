using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Application.Courses;

public sealed class CourseQueries(ICourseStore store)
{
    public Task<CourseDirectoryResult> GetDirectoryAsync(
        Guid currentUserId,
        CourseDirectoryQuery query,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(query);
        EnsureUser(currentUserId);

        return store.GetDirectoryAsync(
            currentUserId,
            Normalize(query),
            cancellationToken);
    }

    public Task<CourseDetail?> GetDetailAsync(
        Guid currentUserId,
        Guid courseId,
        CancellationToken cancellationToken = default)
    {
        EnsureUser(currentUserId);
        EnsureCourse(courseId);

        return store.GetDetailAsync(currentUserId, courseId, cancellationToken);
    }

    public Task<MyCoursesResult> GetMyCoursesAsync(
        Guid currentUserId,
        MyCoursesQuery query,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(query);
        EnsureUser(currentUserId);

        if (!Enum.IsDefined(query.Tab))
        {
            throw new ArgumentOutOfRangeException(nameof(query), "Unknown course collection tab.");
        }

        return store.GetMyCoursesAsync(
            currentUserId,
            Normalize(query),
            cancellationToken);
    }

    private static CourseDirectoryQuery Normalize(CourseDirectoryQuery query)
    {
        if (!Enum.IsDefined(query.Sort))
        {
            throw new ArgumentOutOfRangeException(nameof(query), "Unknown course sort order.");
        }

        if (query.Category is { } category && !Enum.IsDefined(category))
        {
            throw new ArgumentOutOfRangeException(nameof(query), "Unknown course category.");
        }

        if (query.Difficulty is { } difficulty && !Enum.IsDefined(difficulty))
        {
            throw new ArgumentOutOfRangeException(nameof(query), "Unknown course difficulty.");
        }

        return query with
        {
            Keyword = NormalizeKeyword(query.Keyword),
            Page = NormalizePage(query.Page),
            Size = NormalizeSize(query.Size),
        };
    }

    private static MyCoursesQuery Normalize(MyCoursesQuery query)
    {
        return query with
        {
            Keyword = NormalizeKeyword(query.Keyword),
            Page = NormalizePage(query.Page),
            Size = NormalizeSize(query.Size),
        };
    }

    private static string? NormalizeKeyword(string? keyword)
    {
        var normalized = string.IsNullOrWhiteSpace(keyword) ? null : keyword.Trim();
        if (normalized?.Length > 100)
        {
            throw new ArgumentOutOfRangeException(nameof(keyword), "Keyword cannot exceed 100 characters.");
        }

        return normalized;
    }

    private static int NormalizePage(int page)
    {
        return Math.Max(page, 1);
    }

    private static int NormalizeSize(int size)
    {
        return size < 1 ? 12 : Math.Min(size, 100);
    }

    private static void EnsureUser(Guid currentUserId)
    {
        if (currentUserId == Guid.Empty)
        {
            throw new ArgumentException("Current user ID is required.", nameof(currentUserId));
        }
    }

    private static void EnsureCourse(Guid courseId)
    {
        if (courseId == Guid.Empty)
        {
            throw new ArgumentException("Course ID is required.", nameof(courseId));
        }
    }
}
