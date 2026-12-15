using Microsoft.EntityFrameworkCore;
using TrainingSystem.Application.Courses;
using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Infrastructure.Persistence.Courses;

public sealed class CourseQueryStore(TrainingDbContext dbContext)
{
    private const string SearchCollation = "Latin1_General_100_CI_AS_SC";
    private const string LikeEscapeCharacter = "\\";

    public async Task<CourseDirectoryResult> GetDirectoryAsync(
        Guid currentUserId,
        CourseDirectoryQuery query,
        CancellationToken cancellationToken = default)
    {
        var counts = await GetCategoryCountsAsync(cancellationToken);
        var courses = ApplyKeyword(dbContext.Courses.AsNoTracking(), query.Keyword);

        if (query.Category is { } category)
        {
            courses = courses.Where(course => course.Category == category);
        }

        if (query.Difficulty is { } difficulty)
        {
            courses = courses.Where(course => course.Difficulty == difficulty);
        }

        var total = await courses.CountAsync(cancellationToken);
        var totalPages = GetTotalPages(total, query.Size);
        var page = GetEffectivePage(query.Page, totalPages);
        var orderedCourses = ApplySort(courses, query.Sort);
        var items = await ProjectCourses(orderedCourses, currentUserId)
            .Skip((page - 1) * query.Size)
            .Take(query.Size)
            .ToListAsync(cancellationToken);

        return new CourseDirectoryResult(items, page, query.Size, total, totalPages, counts);
    }

    public async Task<CourseDetail?> GetDetailAsync(
        Guid currentUserId,
        Guid courseId,
        CancellationToken cancellationToken = default)
    {
        var course = await dbContext.Courses
            .AsNoTracking()
            .Where(candidate => candidate.Id == courseId)
            .Select(candidate => new CourseDetail(
                candidate.Id,
                candidate.Title,
                candidate.Description,
                candidate.CoverImageUrl,
                candidate.InstructorName,
                candidate.Category,
                candidate.Difficulty,
                candidate.CreatedAt,
                candidate.DurationMinutes,
                dbContext.CourseEnrollments.Count(enrollment => enrollment.CourseId == candidate.Id),
                dbContext.CourseEnrollments
                    .Where(enrollment => enrollment.UserId == currentUserId && enrollment.CourseId == candidate.Id)
                    .Select(enrollment => (EnrollmentStatus?)enrollment.Status)
                    .FirstOrDefault(),
                dbContext.CourseFavorites.Any(favorite =>
                    favorite.UserId == currentUserId && favorite.CourseId == candidate.Id),
                Array.Empty<CourseChapterSummary>()))
            .SingleOrDefaultAsync(cancellationToken);

        if (course is null)
        {
            return null;
        }

        var chapterRows = await dbContext.CourseChapters
            .AsNoTracking()
            .Where(chapter => chapter.CourseId == courseId)
            .OrderBy(chapter => chapter.SortOrder)
            .ThenBy(chapter => chapter.Id)
            .Select(chapter => new
            {
                chapter.Id,
                chapter.ParentId,
                chapter.Title,
                chapter.SortOrder,
                chapter.DurationMinutes,
            })
            .ToListAsync(cancellationToken);

        var chapters = chapterRows
            .Where(chapter => chapter.ParentId is null)
            .Select(chapter => new CourseChapterSummary(
                chapter.Id,
                chapter.Title,
                chapter.SortOrder,
                chapter.DurationMinutes,
                chapterRows
                    .Where(child => child.ParentId == chapter.Id)
                    .Select(child => new CourseChapterSummary(
                        child.Id,
                        child.Title,
                        child.SortOrder,
                        child.DurationMinutes,
                        Array.Empty<CourseChapterSummary>()))
                    .ToArray()))
            .ToArray();

        return course with { Chapters = chapters };
    }

    public async Task<MyCoursesResult> GetMyCoursesAsync(
        Guid currentUserId,
        MyCoursesQuery query,
        CancellationToken cancellationToken = default)
    {
        var counts = await GetTabCountsAsync(currentUserId, cancellationToken);
        var courses = GetTabCourses(currentUserId, query.Tab);
        courses = ApplyKeyword(courses, query.Keyword);
        var total = await courses.CountAsync(cancellationToken);
        var totalPages = GetTotalPages(total, query.Size);
        var page = GetEffectivePage(query.Page, totalPages);
        var orderedCourses = courses
            .OrderByDescending(course => course.CreatedAt)
            .ThenBy(course => course.Id);
        var items = await ProjectCourses(orderedCourses, currentUserId)
            .Skip((page - 1) * query.Size)
            .Take(query.Size)
            .ToListAsync(cancellationToken);

        return new MyCoursesResult(items, page, query.Size, total, totalPages, counts);
    }

    private async Task<CourseCategoryCounts> GetCategoryCountsAsync(CancellationToken cancellationToken)
    {
        return await dbContext.Courses
            .AsNoTracking()
            .GroupBy(_ => 1)
            .Select(group => new CourseCategoryCounts(
                group.Count(),
                group.Count(course => course.Category == CourseCategory.InformationSecurity),
                group.Count(course => course.Category == CourseCategory.SoftwareDevelopment),
                group.Count(course => course.Category == CourseCategory.AiDevelopment)))
            .SingleOrDefaultAsync(cancellationToken)
            ?? new CourseCategoryCounts(0, 0, 0, 0);
    }

    private async Task<CourseTabCounts> GetTabCountsAsync(
        Guid currentUserId,
        CancellationToken cancellationToken)
    {
        return await dbContext.Courses
            .AsNoTracking()
            .GroupBy(_ => 1)
            .Select(group => new CourseTabCounts(
                group.Count(course => dbContext.CourseEnrollments.Any(enrollment =>
                    enrollment.UserId == currentUserId
                    && enrollment.CourseId == course.Id
                    && enrollment.Status == EnrollmentStatus.InProgress)),
                group.Count(course => dbContext.CourseEnrollments.Any(enrollment =>
                    enrollment.UserId == currentUserId
                    && enrollment.CourseId == course.Id
                    && enrollment.Status == EnrollmentStatus.Completed)),
                group.Count(course => dbContext.CourseFavorites.Any(favorite =>
                    favorite.UserId == currentUserId && favorite.CourseId == course.Id))))
            .SingleOrDefaultAsync(cancellationToken)
            ?? new CourseTabCounts(0, 0, 0);
    }

    private IQueryable<Course> GetTabCourses(Guid currentUserId, CourseCollectionTab tab)
    {
        return tab switch
        {
            CourseCollectionTab.InProgress => dbContext.Courses.Where(course =>
                dbContext.CourseEnrollments.Any(enrollment =>
                    enrollment.UserId == currentUserId
                    && enrollment.CourseId == course.Id
                    && enrollment.Status == EnrollmentStatus.InProgress)),
            CourseCollectionTab.Completed => dbContext.Courses.Where(course =>
                dbContext.CourseEnrollments.Any(enrollment =>
                    enrollment.UserId == currentUserId
                    && enrollment.CourseId == course.Id
                    && enrollment.Status == EnrollmentStatus.Completed)),
            CourseCollectionTab.Favorites => dbContext.Courses.Where(course =>
                dbContext.CourseFavorites.Any(favorite =>
                    favorite.UserId == currentUserId && favorite.CourseId == course.Id)),
            _ => throw new ArgumentOutOfRangeException(nameof(tab), "Unknown course collection tab."),
        };
    }

    private IQueryable<CourseSummary> ProjectCourses(IQueryable<Course> courses, Guid currentUserId)
    {
        return courses.Select(course => new CourseSummary(
            course.Id,
            course.Title,
            course.Description,
            course.CoverImageUrl,
            course.InstructorName,
            course.Category,
            course.Difficulty,
            course.DurationMinutes,
            dbContext.CourseEnrollments.Count(enrollment => enrollment.CourseId == course.Id),
            dbContext.CourseEnrollments
                .Where(enrollment => enrollment.UserId == currentUserId && enrollment.CourseId == course.Id)
                .Select(enrollment => (EnrollmentStatus?)enrollment.Status)
                .FirstOrDefault(),
            dbContext.CourseFavorites.Any(favorite =>
                favorite.UserId == currentUserId && favorite.CourseId == course.Id),
            course.CreatedAt));
    }

    private static IQueryable<Course> ApplyKeyword(IQueryable<Course> courses, string? keyword)
    {
        if (string.IsNullOrWhiteSpace(keyword))
        {
            return courses;
        }

        var pattern = $"%{EscapeLikePattern(keyword.Trim())}%";
        return courses.Where(course =>
            EF.Functions.Like(
                EF.Functions.Collate(course.Title, SearchCollation),
                pattern,
                LikeEscapeCharacter)
            || EF.Functions.Like(
                EF.Functions.Collate(course.InstructorName, SearchCollation),
                pattern,
                LikeEscapeCharacter));
    }

    private IOrderedQueryable<Course> ApplySort(IQueryable<Course> courses, CourseSortOrder sortOrder)
    {
        return sortOrder switch
        {
            CourseSortOrder.Newest => courses
                .OrderByDescending(course => course.CreatedAt)
                .ThenBy(course => course.Id),
            CourseSortOrder.Popular => courses
                .OrderByDescending(course =>
                    dbContext.CourseEnrollments.Count(enrollment => enrollment.CourseId == course.Id))
                .ThenBy(course => course.Id),
            _ => throw new ArgumentOutOfRangeException(nameof(sortOrder), "Unknown course sort order."),
        };
    }

    private static string EscapeLikePattern(string keyword)
    {
        return keyword
            .Replace(LikeEscapeCharacter, LikeEscapeCharacter + LikeEscapeCharacter, StringComparison.Ordinal)
            .Replace("%", LikeEscapeCharacter + "%", StringComparison.Ordinal)
            .Replace("_", LikeEscapeCharacter + "_", StringComparison.Ordinal)
            .Replace("[", LikeEscapeCharacter + "[", StringComparison.Ordinal);
    }

    private static int GetTotalPages(int total, int size)
    {
        return total == 0 ? 0 : (int)Math.Ceiling((double)total / size);
    }

    private static int GetEffectivePage(int requestedPage, int totalPages)
    {
        return totalPages == 0 ? 1 : Math.Min(requestedPage, totalPages);
    }
}
