using System.Linq.Expressions;
using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using TrainingSystem.Application.Abstractions;
using TrainingSystem.Application.Authentication;
using TrainingSystem.Application.Courses;
using TrainingSystem.Domain.Courses;
using TrainingSystem.Domain.Organization.Aggregates;
using TrainingSystem.Domain.Organization.Repositories;

namespace TrainingSystem.Api.Tests;

public sealed class CoursesApiTests
{
    [Fact]
    public async Task Course_reads_require_a_student_and_reject_other_authenticated_roles()
    {
        using var fixture = CreateFixture();
        using var anonymousClient = CreateClient(fixture.Factory);

        using var catalog = await anonymousClient.GetAsync("/api/courses");
        using var detail = await anonymousClient.GetAsync($"/api/courses/{fixture.CourseId}");
        using var myCourses = await anonymousClient.GetAsync("/api/me/courses?tab=studying");

        Assert.Equal(HttpStatusCode.Unauthorized, catalog.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, detail.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, myCourses.StatusCode);

        using var teacherClient = CreateClient(fixture.Factory);
        var antiforgeryToken = await GetAntiforgeryTokenAsync(teacherClient);
        using var login = await LoginAsync(
            teacherClient,
            "teacher-test",
            fixture.TeacherPassword,
            antiforgeryToken);
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);

        using var forbidden = await teacherClient.GetAsync("/api/courses");
        Assert.Equal(HttpStatusCode.Forbidden, forbidden.StatusCode);
        Assert.Equal("application/problem+json", forbidden.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task Directory_endpoint_maps_combined_filters_and_returns_category_counts()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        await LoginStudentAsync(client, fixture);

        using var response = await client.GetAsync(
            "/api/courses?keyword=secure&category=software&difficulty=advanced&sort=popular&page=3&size=15");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(fixture.StudentId, fixture.CourseStore.DirectoryUserId);
        Assert.Equal(
            new CourseDirectoryQuery(
                "secure",
                CourseCategory.SoftwareDevelopment,
                CourseDifficulty.Advanced,
                CourseSortOrder.Popular,
                3,
                15),
            fixture.CourseStore.DirectoryQuery);
        using var body = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
        var data = body.RootElement.GetProperty("data");
        Assert.Equal(15, data.GetProperty("size").GetInt32());
        Assert.Equal(24, data.GetProperty("total").GetInt32());
        Assert.Equal(2, data.GetProperty("totalPages").GetInt32());
        Assert.Equal(24, data.GetProperty("categoryCounts").GetProperty("all").GetInt32());
        Assert.Equal(8, data.GetProperty("categoryCounts").GetProperty("software").GetInt32());
        var item = data.GetProperty("items")[0];
        Assert.Equal(fixture.CourseId, item.GetProperty("id").GetGuid());
        Assert.Equal("软件开发", item.GetProperty("category").GetString());
        Assert.Equal("高阶", item.GetProperty("difficulty").GetString());
        Assert.True(item.TryGetProperty("createdAt", out _));
        Assert.Equal(4, item.GetProperty("learnerCount").GetInt32());
    }

    [Fact]
    public async Task Directory_page_and_size_are_normalized_before_the_store_is_called()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        await LoginStudentAsync(client, fixture);

        using var response = await client.GetAsync("/api/courses?page=0&size=0");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(1, fixture.CourseStore.DirectoryQuery?.Page);
        Assert.Equal(12, fixture.CourseStore.DirectoryQuery?.Size);
    }

    [Fact]
    public async Task Invalid_directory_values_return_field_errors_and_oversized_pages_are_capped()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        await LoginStudentAsync(client, fixture);

        using var invalidCategory = await client.GetAsync("/api/courses?category=unknown");
        using var invalidDifficulty = await client.GetAsync("/api/courses?difficulty=expert");
        using var invalidSort = await client.GetAsync("/api/courses?sort=oldest");
        using var invalidPage = await client.GetAsync("/api/courses?page=not-a-number");
        using var invalidSize = await client.GetAsync("/api/courses?size=not-a-number");
        using var longKeyword = await client.GetAsync($"/api/courses?keyword={new string('x', 101)}");
        using var invalidTab = await client.GetAsync("/api/me/courses?tab=unknown");
        using var cappedSize = await client.GetAsync("/api/courses?size=101");

        Assert.Equal(HttpStatusCode.BadRequest, invalidCategory.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, invalidDifficulty.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, invalidSort.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, invalidPage.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, invalidSize.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, longKeyword.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, invalidTab.StatusCode);
        Assert.Equal(HttpStatusCode.OK, cappedSize.StatusCode);
        Assert.Equal(100, fixture.CourseStore.DirectoryQuery?.Size);
        await AssertFieldError(invalidCategory, "category");
        await AssertFieldError(invalidDifficulty, "difficulty");
        await AssertFieldError(invalidSort, "sort");
        await AssertFieldError(invalidPage, "page");
        await AssertFieldError(invalidSize, "size");
        await AssertFieldError(longKeyword, "keyword");
        await AssertFieldError(invalidTab, "tab");

        static async Task AssertFieldError(HttpResponseMessage response, string field)
        {
            using var body = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
            var errors = body.RootElement.GetProperty("errors");
            Assert.True(
                errors.TryGetProperty(field, out var messages),
                $"Expected validation error for '{field}', got: {string.Join(", ", errors.EnumerateObject().Select(error => error.Name))}");
            Assert.Equal(JsonValueKind.Array, messages.ValueKind);
            Assert.NotEmpty(messages.EnumerateArray());
        }
    }

    [Fact]
    public async Task My_courses_endpoint_maps_tab_and_returns_all_tab_counts()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        await LoginStudentAsync(client, fixture);

        using var response = await client.GetAsync(
            "/api/me/courses?tab=favorite&page=2&size=12&keyword=course");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(fixture.StudentId, fixture.CourseStore.MyCoursesUserId);
        Assert.Equal(
            new MyCoursesQuery(CourseCollectionTab.Favorites, 2, 12, "course"),
            fixture.CourseStore.MyCoursesQuery);
        using var body = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
        var data = body.RootElement.GetProperty("data");
        Assert.Equal(3, data.GetProperty("tabCounts").GetProperty("studying").GetInt32());
        Assert.Equal(2, data.GetProperty("tabCounts").GetProperty("completed").GetInt32());
        Assert.Equal(5, data.GetProperty("tabCounts").GetProperty("favorite").GetInt32());
        Assert.True(data.GetProperty("items").ValueKind == JsonValueKind.Array);
    }

    [Fact]
    public async Task Missing_course_detail_returns_not_found_problem_details()
    {
        using var fixture = CreateFixture();
        fixture.CourseStore.Detail = null;
        using var client = CreateClient(fixture.Factory);
        await LoginStudentAsync(client, fixture);

        using var response = await client.GetAsync($"/api/courses/{fixture.CourseId}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal(fixture.CourseId, fixture.CourseStore.DetailRequestedCourseId);
    }

    [Fact]
    public async Task Course_detail_returns_a_stable_response_shape_and_uses_the_authenticated_identity()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        await LoginStudentAsync(client, fixture);

        using var response = await client.GetAsync($"/api/courses/{fixture.CourseId}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(fixture.StudentId, fixture.CourseStore.DetailRequestedUserId);
        using var body = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
        var data = body.RootElement.GetProperty("data");
        Assert.Equal(fixture.CourseId, data.GetProperty("id").GetGuid());
        Assert.Equal("测试课程", data.GetProperty("title").GetString());
        Assert.Equal("信息安全", data.GetProperty("category").GetString());
        Assert.Equal("入门", data.GetProperty("difficulty").GetString());
        Assert.Equal(TimeSpan.Zero, data.GetProperty("createdAt").GetDateTimeOffset().Offset);
        Assert.Equal("学习中", data.GetProperty("enrollmentStatus").GetString());
        Assert.True(data.GetProperty("isFavorite").GetBoolean());
        Assert.True(data.GetProperty("chapters").GetArrayLength() > 0);
    }

    [Fact]
    public async Task Separate_student_sessions_are_passed_to_the_store_as_distinct_current_users()
    {
        using var fixture = CreateFixture();
        using var firstClient = CreateClient(fixture.Factory);
        using var secondClient = CreateClient(fixture.Factory);
        await LoginStudentAsync(firstClient, fixture);
        await LoginSecondStudentAsync(secondClient, fixture);

        using var firstResponse = await firstClient.GetAsync($"/api/courses/{fixture.CourseId}");
        Assert.Equal(HttpStatusCode.OK, firstResponse.StatusCode);
        Assert.Equal(fixture.StudentId, fixture.CourseStore.DetailRequestedUserId);

        using var secondResponse = await secondClient.GetAsync($"/api/courses/{fixture.CourseId}");
        Assert.Equal(HttpStatusCode.OK, secondResponse.StatusCode);
        Assert.Equal(fixture.SecondStudentId, fixture.CourseStore.DetailRequestedUserId);
        Assert.NotEqual(fixture.StudentId, fixture.CourseStore.DetailRequestedUserId);
    }

    [Fact]
    public async Task Course_writes_validate_antiforgery_before_authentication_and_bind_the_current_user()
    {
        using var fixture = CreateFixture();
        using var anonymousClient = CreateClient(fixture.Factory);
        using var missingToken = await anonymousClient.PostAsync(
            $"/api/courses/{fixture.CourseId}/enrollment",
            JsonContent.Create(new { }));
        var token = await GetAntiforgeryTokenAsync(anonymousClient);
        using var invalidToken = await PostWithTokenAsync(
            anonymousClient,
            $"/api/courses/{fixture.CourseId}/enrollment",
            new { },
            "invalid-token");
        using var anonymousWithToken = await PostWithTokenAsync(
            anonymousClient,
            $"/api/courses/{fixture.CourseId}/enrollment",
            new { },
            token);

        Assert.Equal(HttpStatusCode.BadRequest, missingToken.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, invalidToken.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, anonymousWithToken.StatusCode);

        using var client = CreateClient(fixture.Factory);
        await LoginStudentAsync(client, fixture);
        token = await GetAntiforgeryTokenAsync(client);
        using var enrollment = await PostWithTokenAsync(
            client,
            $"/api/courses/{fixture.CourseId}/enrollment",
            new { },
            token);
        Assert.Equal(HttpStatusCode.OK, enrollment.StatusCode);
        Assert.Equal(fixture.StudentId, fixture.CourseStore.CommandUserId);
        Assert.Equal(fixture.CourseId, fixture.CourseStore.CommandCourseId);
        using (var body = await JsonDocument.ParseAsync(await enrollment.Content.ReadAsStreamAsync()))
        {
            Assert.Equal(
                "学习中",
                body.RootElement.GetProperty("data").GetProperty("enrollmentStatus").GetString());
        }

        token = await GetAntiforgeryTokenAsync(client);
        using var favorite = await PutWithTokenAsync(
            client,
            $"/api/courses/{fixture.CourseId}/favorite",
            new { isFavorite = true },
            token);
        Assert.Equal(HttpStatusCode.OK, favorite.StatusCode);
        Assert.True(fixture.CourseStore.FavoriteValue);
        using (var body = await JsonDocument.ParseAsync(await favorite.Content.ReadAsStreamAsync()))
        {
            Assert.True(body.RootElement.GetProperty("data").GetProperty("isFavorite").GetBoolean());
        }

        token = await GetAntiforgeryTokenAsync(client);
        using var missingFavoriteValue = await PutWithTokenAsync(
            client,
            $"/api/courses/{fixture.CourseId}/favorite",
            new { },
            token);
        Assert.Equal(HttpStatusCode.BadRequest, missingFavoriteValue.StatusCode);
    }

    private static Fixture CreateFixture()
    {
        var studentPassword = CreateSecret();
        var secondStudentPassword = CreateSecret();
        var teacherPassword = CreateSecret();
        var student = NewUser("student1", "学员", "student");
        var secondStudent = NewUser("student2", "学员二", "student");
        var teacher = NewUser("teacher-test", "测试教师", "teacher");
        var passwords = new FakePasswordHashService(new Dictionary<string, string>
        {
            [student.PasswordHash] = studentPassword,
            [secondStudent.PasswordHash] = secondStudentPassword,
            [teacher.PasswordHash] = teacherPassword,
        });
        var users = new FakeUserRepository(student, secondStudent, teacher);
        var studentId = student.Id;
        var courseId = Guid.NewGuid();
        var courseStore = new FakeCourseStore(courseId);
        var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Testing");
            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<IUserRepository>();
                services.RemoveAll<IPasswordHashService>();
                services.AddSingleton<IUserRepository>(users);
                services.AddSingleton<IPasswordHashService>(passwords);
                services.AddSingleton<ICourseStore>(courseStore);
                services.AddScoped<CourseQueries>();
                services.AddScoped<CourseCommands>();
            });
        });

        return new Fixture(
            factory,
            studentId,
            secondStudent.Id,
            courseId,
            studentPassword,
            secondStudentPassword,
            teacherPassword,
            courseStore);
    }

    private static HttpClient CreateClient(WebApplicationFactory<Program> factory)
    {
        return factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
            AllowAutoRedirect = false,
            HandleCookies = true,
        });
    }

    private static async Task LoginStudentAsync(HttpClient client, Fixture fixture)
    {
        var token = await GetAntiforgeryTokenAsync(client);
        using var response = await LoginAsync(client, "student1", fixture.StudentPassword, token);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    private static async Task LoginSecondStudentAsync(HttpClient client, Fixture fixture)
    {
        var token = await GetAntiforgeryTokenAsync(client);
        using var response = await LoginAsync(client, "student2", fixture.SecondStudentPassword, token);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    private static Task<HttpResponseMessage> LoginAsync(
        HttpClient client,
        string username,
        string password,
        string token)
    {
        return PostWithTokenAsync(
            client,
            "/api/auth/login",
            new { username, password, rememberMe = false },
            token);
    }

    private static async Task<string> GetAntiforgeryTokenAsync(HttpClient client)
    {
        using var response = await client.GetAsync("/api/antiforgery");
        response.EnsureSuccessStatusCode();
        using var body = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
        return body.RootElement.GetProperty("data").GetProperty("requestToken").GetString()
            ?? throw new InvalidOperationException("The antiforgery endpoint returned no request token.");
    }

    private static Task<HttpResponseMessage> PostWithTokenAsync<T>(
        HttpClient client,
        string path,
        T body,
        string token)
    {
        return SendWithTokenAsync(client, HttpMethod.Post, path, body, token);
    }

    private static Task<HttpResponseMessage> PutWithTokenAsync<T>(
        HttpClient client,
        string path,
        T body,
        string token)
    {
        return SendWithTokenAsync(client, HttpMethod.Put, path, body, token);
    }

    private static Task<HttpResponseMessage> SendWithTokenAsync<T>(
        HttpClient client,
        HttpMethod method,
        string path,
        T body,
        string token)
    {
        var request = new HttpRequestMessage(method, path)
        {
            Content = JsonContent.Create(body),
        };
        request.Headers.Add("X-XSRF-TOKEN", token);
        return client.SendAsync(request);
    }

    private static User NewUser(string username, string displayName, string roleCode)
    {
        var hash = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
        var user = new User(username, displayName, hash);
        user.AssignRole(new Role(roleCode, displayName));
        return user;
    }

    private static string CreateSecret()
    {
        return Convert.ToBase64String(RandomNumberGenerator.GetBytes(24));
    }

    private sealed record Fixture(
        WebApplicationFactory<Program> Factory,
        Guid StudentId,
        Guid SecondStudentId,
        Guid CourseId,
        string StudentPassword,
        string SecondStudentPassword,
        string TeacherPassword,
        FakeCourseStore CourseStore) : IDisposable
    {
        public void Dispose()
        {
            Factory.Dispose();
        }
    }

    private sealed class FakePasswordHashService(IReadOnlyDictionary<string, string> passwords)
        : IPasswordHashService
    {
        public string HashPassword(string password)
        {
            return Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
        }

        public bool VerifyPassword(string passwordHash, string password)
        {
            return passwords.TryGetValue(passwordHash, out var expected)
                && string.Equals(expected, password, StringComparison.Ordinal);
        }
    }

    private sealed class FakeUserRepository(params User[] users) : IUserRepository
    {
        private readonly List<User> _users = [.. users];

        public Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_users.FirstOrDefault(user => user.Username == username));
        }

        public Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_users.FirstOrDefault(user => user.Id == id));
        }

        public Task<IReadOnlyList<User>> GetPageAsync(
            Expression<Func<User, bool>> predicate,
            Expression<Func<User, object>> orderBy,
            bool descending,
            int skip,
            int take,
            CancellationToken cancellationToken = default)
        {
            var query = _users.AsQueryable().Where(predicate);
            query = descending ? query.OrderByDescending(orderBy) : query.OrderBy(orderBy);
            return Task.FromResult<IReadOnlyList<User>>(query.Skip(skip).Take(take).ToList());
        }

        public Task<int> CountAsync(Expression<Func<User, bool>> predicate, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(_users.AsQueryable().Count(predicate));
        }

        public void Add(User entity) => _users.Add(entity);

        public void Update(User entity)
        {
        }

        public void Remove(User entity) => _users.Remove(entity);
    }

    private sealed class FakeCourseStore(Guid courseId) : ICourseStore
    {
        public Guid CourseId { get; } = courseId;

        public Guid DirectoryUserId { get; private set; }

        public CourseDirectoryQuery? DirectoryQuery { get; private set; }

        public Guid MyCoursesUserId { get; private set; }

        public MyCoursesQuery? MyCoursesQuery { get; private set; }

        public Guid DetailRequestedCourseId { get; private set; }

        public Guid DetailRequestedUserId { get; private set; }

        public Guid CommandUserId { get; private set; }

        public Guid CommandCourseId { get; private set; }

        public bool? FavoriteValue { get; private set; }

        public CourseDetail? Detail { get; set; } = new(
            courseId,
            "测试课程",
            "合成课程简介",
            null,
            "合成讲师",
            CourseCategory.InformationSecurity,
            CourseDifficulty.Beginner,
            new DateTime(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc),
            30,
            5,
            EnrollmentStatus.InProgress,
            true,
            [new CourseChapterSummary(
                Guid.NewGuid(),
                "第一章",
                1,
                30,
                [
                    new CourseChapterSummary(
                        Guid.NewGuid(),
                        "第一节",
                        1,
                        30,
                        Array.Empty<CourseChapterSummary>())
                ])]);

        public Task<CourseDirectoryResult> GetDirectoryAsync(
            Guid currentUserId,
            CourseDirectoryQuery query,
            CancellationToken cancellationToken = default)
        {
            DirectoryUserId = currentUserId;
            DirectoryQuery = query;
            return Task.FromResult(new CourseDirectoryResult(
                [new CourseSummary(
                    CourseId,
                    "测试课程",
                    "合成课程简介",
                    null,
                    "合成讲师",
                    CourseCategory.SoftwareDevelopment,
                    CourseDifficulty.Advanced,
                    30,
                    4,
                    null,
                    false,
                    new DateTime(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc))],
                query.Page,
                query.Size,
                24,
                2,
                new CourseCategoryCounts(24, 8, 8, 8)));
        }

        public Task<CourseDetail?> GetDetailAsync(
            Guid currentUserId,
            Guid requestedCourseId,
            CancellationToken cancellationToken = default)
        {
            DetailRequestedCourseId = requestedCourseId;
            DetailRequestedUserId = currentUserId;
            return Task.FromResult(Detail);
        }

        public Task<MyCoursesResult> GetMyCoursesAsync(
            Guid currentUserId,
            MyCoursesQuery query,
            CancellationToken cancellationToken = default)
        {
            MyCoursesUserId = currentUserId;
            MyCoursesQuery = query;
            return Task.FromResult(new MyCoursesResult(
                [],
                query.Page,
                query.Size,
                0,
                0,
                new CourseTabCounts(3, 2, 5)));
        }

        public Task<CourseEnrollment> EnrollAsync(
            Guid currentUserId,
            Guid requestedCourseId,
            CancellationToken cancellationToken = default)
        {
            CommandUserId = currentUserId;
            CommandCourseId = requestedCourseId;
            return Task.FromResult(new CourseEnrollment(currentUserId, requestedCourseId));
        }

        public Task<bool> SetFavoriteAsync(
            Guid currentUserId,
            Guid requestedCourseId,
            bool isFavorite,
            CancellationToken cancellationToken = default)
        {
            CommandUserId = currentUserId;
            CommandCourseId = requestedCourseId;
            FavoriteValue = isFavorite;
            return Task.FromResult(isFavorite);
        }
    }
}
