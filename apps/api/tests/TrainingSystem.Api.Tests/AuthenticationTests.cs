using System.Linq.Expressions;
using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;
using TrainingSystem.Application.Abstractions;
using TrainingSystem.Domain.Organization.Aggregates;
using TrainingSystem.Domain.Organization.Repositories;

namespace TrainingSystem.Api.Tests;

public sealed class AuthenticationTests
{
    [Fact]
    public async Task Unauthenticated_me_returns_problem_details_without_redirect()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);

        using var response = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        Assert.False(response.Headers.Contains("Location"));
        using var body = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
        Assert.Equal(401, body.RootElement.GetProperty("status").GetInt32());
        Assert.True(body.RootElement.TryGetProperty("traceId", out _));
    }

    [Fact]
    public async Task Login_requires_a_valid_antiforgery_header()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        await GetAntiforgeryTokenAsync(client);

        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/auth/login")
        {
            Content = JsonContent.Create(new { username = "student1", password = fixture.StudentPassword, rememberMe = false })
        };

        using var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        Assert.DoesNotContain(
            response.Headers.TryGetValues("Set-Cookie", out var cookies) ? cookies : [],
            value => value.StartsWith("Training.Auth=", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Invalid_and_cookie_mismatched_antiforgery_tokens_are_rejected()
    {
        using var firstFixture = CreateFixture();
        using var firstClient = CreateClient(firstFixture.Factory);
        var firstToken = await GetAntiforgeryTokenAsync(firstClient);
        using var secondFixture = CreateFixture();
        using var secondClient = CreateClient(secondFixture.Factory);
        await GetAntiforgeryTokenAsync(secondClient);

        using var invalid = await PostLoginAsync(
            secondClient,
            "student1",
            secondFixture.StudentPassword,
            rememberMe: false,
            "invalid-token");
        using var mismatched = await PostLoginAsync(
            secondClient,
            "student1",
            secondFixture.StudentPassword,
            rememberMe: false,
            firstToken);

        Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, mismatched.StatusCode);
    }

    [Fact]
    public async Task Invalid_login_fields_return_field_level_problem_details()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        var token = await GetAntiforgeryTokenAsync(client);
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/auth/login")
        {
            Content = JsonContent.Create(new
            {
                username = new string('x', 65),
                password = fixture.StudentPassword,
                rememberMe = false
            })
        };
        request.Headers.Add("X-XSRF-TOKEN", token);

        using var response = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        using var body = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
        Assert.Equal(400, body.RootElement.GetProperty("status").GetInt32());
        Assert.True(body.RootElement.TryGetProperty("detail", out _));
        Assert.True(body.RootElement.TryGetProperty("errors", out var errors));
        Assert.True(errors.TryGetProperty("Username", out _));
    }

    [Fact]
    public async Task Unknown_username_and_incorrect_password_return_the_same_unauthorized_error()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        var token = await GetAntiforgeryTokenAsync(client);

        using var unknown = await PostLoginAsync(
            client,
            "unknown-user",
            fixture.StudentPassword,
            rememberMe: false,
            token);
        using var incorrect = await PostLoginAsync(
            client,
            "student1",
            CreateSecret(),
            rememberMe: false,
            token);

        Assert.Equal(HttpStatusCode.Unauthorized, unknown.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, incorrect.StatusCode);
        using var unknownBody = await JsonDocument.ParseAsync(await unknown.Content.ReadAsStreamAsync());
        using var incorrectBody = await JsonDocument.ParseAsync(await incorrect.Content.ReadAsStreamAsync());
        Assert.Equal(
            unknownBody.RootElement.GetProperty("detail").GetString(),
            incorrectBody.RootElement.GetProperty("detail").GetString());
    }

    [Fact]
    public async Task Session_cookie_slides_while_persistent_cookie_does_not()
    {
        using var fixture = CreateFixture();
        using var sessionClient = CreateClient(fixture.Factory);
        var sessionToken = await GetAntiforgeryTokenAsync(sessionClient);
        using var sessionLogin = await PostLoginAsync(
            sessionClient,
            "student1",
            fixture.StudentPassword,
            rememberMe: false,
            sessionToken);
        Assert.Equal(HttpStatusCode.OK, sessionLogin.StatusCode);
        var sessionCookie = GetAuthCookie(sessionLogin);
        AssertCookieSecurityAttributes(sessionCookie);
        Assert.DoesNotContain("expires=", sessionCookie, StringComparison.OrdinalIgnoreCase);
        using (var loginBody = await JsonDocument.ParseAsync(await sessionLogin.Content.ReadAsStreamAsync()))
        {
            var user = loginBody.RootElement.GetProperty("data");
            Assert.True(user.TryGetProperty("id", out _));
            Assert.True(user.TryGetProperty("displayName", out _));
            Assert.Equal("student", user.GetProperty("roles")[0].GetString());
            Assert.False(user.TryGetProperty("passwordHash", out _));
        }

        fixture.Clock.Advance(TimeSpan.FromHours(5));
        using var sessionMe = await sessionClient.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.OK, sessionMe.StatusCode);
        var renewedSessionCookie = GetAuthCookie(sessionMe);
        Assert.DoesNotContain("expires=", renewedSessionCookie, StringComparison.OrdinalIgnoreCase);

        using var persistentClient = CreateClient(fixture.Factory);
        var persistentToken = await GetAntiforgeryTokenAsync(persistentClient);
        using var persistentLogin = await PostLoginAsync(
            persistentClient,
            "student1",
            fixture.StudentPassword,
            rememberMe: true,
            persistentToken);
        Assert.Equal(HttpStatusCode.OK, persistentLogin.StatusCode);
        var persistentCookie = GetAuthCookie(persistentLogin);
        AssertCookieSecurityAttributes(persistentCookie);
        Assert.Contains("expires=", persistentCookie, StringComparison.OrdinalIgnoreCase);
        Assert.InRange(
            Math.Abs((GetCookieExpiry(persistentCookie) - fixture.Clock.GetUtcNow().AddDays(30)).TotalSeconds),
            0,
            1);

        fixture.Clock.Advance(TimeSpan.FromDays(16));
        using var persistentMe = await persistentClient.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.OK, persistentMe.StatusCode);
        using (var currentUser = await JsonDocument.ParseAsync(await persistentMe.Content.ReadAsStreamAsync()))
        {
            Assert.Equal(
                "student",
                currentUser.RootElement.GetProperty("data").GetProperty("roles")[0].GetString());
        }
        AssertNoAuthCookie(persistentMe);

        fixture.Clock.Advance(TimeSpan.FromDays(15));
        using var expiredMe = await persistentClient.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, expiredMe.StatusCode);
    }

    [Fact]
    public async Task Authenticated_user_without_student_role_receives_forbidden_problem_details()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        var token = await GetAntiforgeryTokenAsync(client);

        using var login = await PostLoginAsync(
            client,
            "teacher-test",
            fixture.TeacherPassword,
            rememberMe: false,
            token);
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);

        using var response = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task Unexpected_login_failure_returns_generic_problem_details()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        var token = await GetAntiforgeryTokenAsync(client);
        using var response = await PostLoginAsync(
            client,
            "error-trigger",
            fixture.StudentPassword,
            rememberMe: false,
            token);

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        using var body = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
        Assert.Equal(500, body.RootElement.GetProperty("status").GetInt32());
        Assert.DoesNotContain("test-sentinel", body.RootElement.GetProperty("detail").GetString());
    }

    [Fact]
    public async Task Logout_clears_the_cookie_and_returns_null_data()
    {
        using var fixture = CreateFixture();
        using var client = CreateClient(fixture.Factory);
        var token = await GetAntiforgeryTokenAsync(client);
        using var login = await PostLoginAsync(
            client,
            "student1",
            fixture.StudentPassword,
            rememberMe: false,
            token);
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);

        token = await GetAntiforgeryTokenAsync(client);
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/auth/logout")
        {
            Content = JsonContent.Create(new { })
        };
        request.Headers.Add("X-XSRF-TOKEN", token);
        using var logout = await client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, logout.StatusCode);
        using var body = await JsonDocument.ParseAsync(await logout.Content.ReadAsStreamAsync());
        Assert.Equal(JsonValueKind.Null, body.RootElement.GetProperty("data").ValueKind);
        AssertAuthCookieCleared(logout);

        using var me = await client.GetAsync("/api/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, me.StatusCode);
    }

    private static Fixture CreateFixture()
    {
        var clock = new TestTimeProvider();
        var studentPassword = CreateSecret();
        var teacherPassword = CreateSecret();
        var student = NewUser("student1", "学员", "student");
        var teacher = NewUser("teacher-test", "测试教师", "teacher");
        var passwords = new FakePasswordHashService(new Dictionary<string, string>
        {
            [student.PasswordHash] = studentPassword,
            [teacher.PasswordHash] = teacherPassword
        });
        var users = new FakeUserRepository(student, teacher);

        var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Testing");
            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<IUserRepository>();
                services.RemoveAll<IRoleRepository>();
                services.RemoveAll<IDepartmentRepository>();
                services.RemoveAll<IUnitOfWork>();
                services.RemoveAll<IPasswordHashService>();
                services.AddSingleton<IUserRepository>(users);
                services.AddSingleton<IPasswordHashService>(passwords);
                services.AddSingleton<TimeProvider>(clock);
                services.PostConfigure<CookieAuthenticationOptions>(options => options.TimeProvider = clock);
            });
        });

        return new Fixture(factory, clock, studentPassword, teacherPassword);
    }

    private static HttpClient CreateClient(WebApplicationFactory<Program> factory)
    {
        return factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
            AllowAutoRedirect = false,
            HandleCookies = true
        });
    }

    private static async Task<string> GetAntiforgeryTokenAsync(HttpClient client)
    {
        using var response = await client.GetAsync("/api/antiforgery");
        response.EnsureSuccessStatusCode();
        using var body = await JsonDocument.ParseAsync(await response.Content.ReadAsStreamAsync());
        return body.RootElement.GetProperty("data").GetProperty("requestToken").GetString()
            ?? throw new InvalidOperationException("The antiforgery endpoint returned no request token.");
    }

    private static Task<HttpResponseMessage> PostLoginAsync(
        HttpClient client,
        string username,
        string password,
        bool rememberMe,
        string token)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, "/api/auth/login")
        {
            Content = JsonContent.Create(new { username, password, rememberMe })
        };
        request.Headers.Add("X-XSRF-TOKEN", token);
        return client.SendAsync(request);
    }

    private static string GetAuthCookie(HttpResponseMessage response)
    {
        Assert.True(response.Headers.TryGetValues("Set-Cookie", out var headers));
        return Assert.Single(
            headers!,
            header => header.StartsWith("Training.Auth=", StringComparison.Ordinal));
    }

    private static DateTimeOffset GetCookieExpiry(string cookie)
    {
        var expiry = cookie.Split(';')
            .Select(part => part.Trim())
            .Single(part => part.StartsWith("expires=", StringComparison.OrdinalIgnoreCase))
            .Split('=', 2)[1];
        return DateTimeOffset.Parse(expiry, System.Globalization.CultureInfo.InvariantCulture);
    }

    private static void AssertCookieSecurityAttributes(string cookie)
    {
        Assert.Contains("httponly", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("secure", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("samesite=lax", cookie, StringComparison.OrdinalIgnoreCase);
    }

    private static void AssertNoAuthCookie(HttpResponseMessage response)
    {
        Assert.False(response.Headers.TryGetValues("Set-Cookie", out var headers)
            && headers.Any(header => header.StartsWith("Training.Auth=", StringComparison.Ordinal)));
    }

    private static void AssertAuthCookieCleared(HttpResponseMessage response)
    {
        Assert.True(response.Headers.TryGetValues("Set-Cookie", out var headers));
        Assert.Contains(headers!, header =>
            header.StartsWith("Training.Auth=", StringComparison.Ordinal)
            && header.Contains("expires=", StringComparison.OrdinalIgnoreCase));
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
        TestTimeProvider Clock,
        string StudentPassword,
        string TeacherPassword) : IDisposable
    {
        public void Dispose()
        {
            Factory.Dispose();
        }
    }

    private sealed class TestTimeProvider : TimeProvider
    {
        private DateTimeOffset _now = DateTimeOffset.UtcNow;

        public override DateTimeOffset GetUtcNow() => _now;

        public void Advance(TimeSpan duration) => _now = _now.Add(duration);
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
            if (username == "error-trigger")
            {
                throw new InvalidOperationException("test-sentinel");
            }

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
}
