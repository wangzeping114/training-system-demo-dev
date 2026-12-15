using TrainingSystem.Application.Courses;
using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Application.Tests;

public sealed class CoursesTests
{
    [Fact]
    public async Task Directory_query_forwards_combined_filters_and_normalizes_the_keyword()
    {
        var store = new FakeCourseStore();
        var queries = new CourseQueries(store);
        var userId = Guid.NewGuid();

        await queries.GetDirectoryAsync(
            userId,
            new CourseDirectoryQuery(
                "  secure  ",
                CourseCategory.SoftwareDevelopment,
                CourseDifficulty.Advanced,
                CourseSortOrder.Popular,
                2,
                12));

        Assert.Equal(userId, store.DirectoryUserId);
        Assert.Equal(
            new CourseDirectoryQuery(
                "secure",
                CourseCategory.SoftwareDevelopment,
                CourseDifficulty.Advanced,
                CourseSortOrder.Popular,
                2,
                12),
            store.DirectoryQuery);
    }

    [Fact]
    public async Task Directory_query_normalizes_page_and_page_size_boundaries()
    {
        var store = new FakeCourseStore();
        var queries = new CourseQueries(store);

        await queries.GetDirectoryAsync(
            Guid.NewGuid(),
            new CourseDirectoryQuery(Page: 0, Size: 0));

        Assert.Equal(1, store.DirectoryQuery?.Page);
        Assert.Equal(12, store.DirectoryQuery?.Size);

        await queries.GetDirectoryAsync(
            Guid.NewGuid(),
            new CourseDirectoryQuery(Page: 4, Size: 101));

        Assert.Equal(4, store.DirectoryQuery?.Page);
        Assert.Equal(100, store.DirectoryQuery?.Size);
    }

    [Fact]
    public async Task Directory_query_treats_a_blank_keyword_as_no_filter()
    {
        var store = new FakeCourseStore();
        var queries = new CourseQueries(store);

        await queries.GetDirectoryAsync(Guid.NewGuid(), new CourseDirectoryQuery("  \t "));

        Assert.Null(store.DirectoryQuery?.Keyword);
    }

    [Theory]
    [InlineData(CourseSortOrder.Newest)]
    [InlineData(CourseSortOrder.Popular)]
    public async Task Directory_query_forwards_the_requested_stable_sort_order(CourseSortOrder sortOrder)
    {
        var store = new FakeCourseStore();
        var queries = new CourseQueries(store);

        await queries.GetDirectoryAsync(
            Guid.NewGuid(),
            new CourseDirectoryQuery(Sort: sortOrder));

        Assert.Equal(sortOrder, store.DirectoryQuery?.Sort);
    }

    [Fact]
    public async Task My_courses_are_scoped_to_the_authenticated_user()
    {
        var firstUserId = Guid.NewGuid();
        var secondUserId = Guid.NewGuid();
        var store = new FakeCourseStore();
        store.MyCoursesByUser[firstUserId] = MyCoursesResultFor("第一学员课程");
        store.MyCoursesByUser[secondUserId] = MyCoursesResultFor("第二学员课程");
        var queries = new CourseQueries(store);

        var firstResult = await queries.GetMyCoursesAsync(firstUserId, new MyCoursesQuery(CourseCollectionTab.InProgress));
        var secondResult = await queries.GetMyCoursesAsync(secondUserId, new MyCoursesQuery(CourseCollectionTab.InProgress));

        Assert.Equal("第一学员课程", Assert.Single(firstResult.Items).Title);
        Assert.Equal("第二学员课程", Assert.Single(secondResult.Items).Title);
        Assert.Equal([firstUserId, secondUserId], store.MyCoursesUserIds);
    }

    [Fact]
    public async Task My_course_counts_are_not_recomputed_from_the_current_page_or_keyword()
    {
        var userId = Guid.NewGuid();
        var expectedCounts = new CourseTabCounts(8, 3, 5);
        var store = new FakeCourseStore
        {
            MyCoursesResult = new MyCoursesResult(
                [Summary(Guid.NewGuid(), "本页课程")],
                2,
                12,
                1,
                1,
                expectedCounts),
        };
        var queries = new CourseQueries(store);

        var result = await queries.GetMyCoursesAsync(
            userId,
            new MyCoursesQuery(CourseCollectionTab.Favorites, 2, 12, "讲师关键词"));

        Assert.Equal(expectedCounts, result.TabCounts);
        Assert.Equal("讲师关键词", store.MyCoursesQuery?.Keyword);
        Assert.Equal(2, store.MyCoursesQuery?.Page);
    }

    [Fact]
    public async Task My_course_search_is_forwarded_to_the_store_for_cross_page_matching()
    {
        var matchingCourse = Summary(Guid.NewGuid(), "跨页目标课程");
        var store = new FakeCourseStore
        {
            MyCoursesResult = new MyCoursesResult(
                [matchingCourse],
                1,
                12,
                1,
                1,
                new CourseTabCounts(0, 0, 1)),
        };
        var queries = new CourseQueries(store);

        var result = await queries.GetMyCoursesAsync(
            Guid.NewGuid(),
            new MyCoursesQuery(CourseCollectionTab.Favorites, Keyword: "目标"));

        Assert.Equal(matchingCourse, Assert.Single(result.Items));
        Assert.Equal("目标", store.MyCoursesQuery?.Keyword);
    }

    [Fact]
    public async Task Enrollment_and_favorite_commands_use_the_authenticated_user_and_requested_state()
    {
        var userId = Guid.NewGuid();
        var courseId = Guid.NewGuid();
        var store = new FakeCourseStore();
        var commands = new CourseCommands(store);

        var enrollment = await commands.EnrollAsync(userId, courseId);
        var favorite = await commands.SetFavoriteAsync(userId, courseId, true);

        Assert.Equal(userId, store.CommandUserId);
        Assert.Equal(courseId, store.CommandCourseId);
        Assert.Same(store.EnrollmentResult, enrollment);
        Assert.True(favorite);
        Assert.Equal(true, store.FavoriteValue);
    }

    private static MyCoursesResult MyCoursesResultFor(string title)
    {
        return new MyCoursesResult(
            [Summary(Guid.NewGuid(), title)],
            1,
            12,
            1,
            1,
            new CourseTabCounts(1, 0, 0));
    }

    private static CourseSummary Summary(Guid id, string title)
    {
        return new CourseSummary(
            id,
            title,
            "合成课程简介",
            null,
            "合成讲师",
            CourseCategory.InformationSecurity,
            CourseDifficulty.Beginner,
            30,
            0,
            null,
            false,
            DateTime.UnixEpoch);
    }

    private sealed class FakeCourseStore : ICourseStore
    {
        public Guid DirectoryUserId { get; private set; }

        public CourseDirectoryQuery? DirectoryQuery { get; private set; }

        public List<Guid> MyCoursesUserIds { get; } = [];

        public MyCoursesQuery? MyCoursesQuery { get; private set; }

        public Dictionary<Guid, MyCoursesResult> MyCoursesByUser { get; } = [];

        public MyCoursesResult MyCoursesResult { get; init; } = MyCoursesResultFor("课程");

        public Guid CommandUserId { get; private set; }

        public Guid CommandCourseId { get; private set; }

        public bool? FavoriteValue { get; private set; }

        public CourseEnrollment EnrollmentResult { get; } = new(Guid.NewGuid(), Guid.NewGuid());

        public Task<CourseDirectoryResult> GetDirectoryAsync(
            Guid currentUserId,
            CourseDirectoryQuery query,
            CancellationToken cancellationToken = default)
        {
            DirectoryUserId = currentUserId;
            DirectoryQuery = query;
            return Task.FromResult(new CourseDirectoryResult(
                [],
                query.Page,
                query.Size,
                0,
                0,
                new CourseCategoryCounts(0, 0, 0, 0)));
        }

        public Task<CourseDetail?> GetDetailAsync(
            Guid currentUserId,
            Guid courseId,
            CancellationToken cancellationToken = default)
        {
            return Task.FromResult<CourseDetail?>(null);
        }

        public Task<MyCoursesResult> GetMyCoursesAsync(
            Guid currentUserId,
            MyCoursesQuery query,
            CancellationToken cancellationToken = default)
        {
            MyCoursesUserIds.Add(currentUserId);
            MyCoursesQuery = query;
            return Task.FromResult(MyCoursesByUser.GetValueOrDefault(currentUserId) ?? MyCoursesResult);
        }

        public Task<CourseEnrollment> EnrollAsync(
            Guid currentUserId,
            Guid courseId,
            CancellationToken cancellationToken = default)
        {
            CommandUserId = currentUserId;
            CommandCourseId = courseId;
            return Task.FromResult(EnrollmentResult);
        }

        public Task<bool> SetFavoriteAsync(
            Guid currentUserId,
            Guid courseId,
            bool isFavorite,
            CancellationToken cancellationToken = default)
        {
            CommandUserId = currentUserId;
            CommandCourseId = courseId;
            FavoriteValue = isFavorite;
            return Task.FromResult(isFavorite);
        }
    }
}
