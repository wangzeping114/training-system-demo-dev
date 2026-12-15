using System.Diagnostics;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using TrainingSystem.Application.Courses;
using TrainingSystem.Domain.Courses;
using TrainingSystem.Domain.Organization.Aggregates;
using TrainingSystem.Infrastructure.Persistence;
using TrainingSystem.Infrastructure.Persistence.Courses;

namespace TrainingSystem.Infrastructure.Tests;

public sealed class CoursePersistenceTests
{
    private const string InitialMigration = "20261127080330_InitialOrganization";

    [Fact]
    public void Course_seed_entry_points_require_explicit_target_and_synthetic_identity()
    {
        var repositoryRoot = FindRepositoryRoot();
        var seedSql = File.ReadAllText(Path.Combine(repositoryRoot, "refs", "database", "CourseSeedData.sql"));
        var seedScript = File.ReadAllText(Path.Combine(repositoryRoot, "scripts", "seed-course-data.ps1"));

        Assert.Contains("$(TargetDatabase)", seedSql);
        Assert.Contains("$(SyntheticUserId)", seedSql);
        Assert.Contains("$(SyntheticUsername)", seedSql);
        Assert.Contains(":on error exit", seedSql);
        Assert.Contains("ConfirmDatabase", seedScript);
        Assert.Contains("BackupConfirmed", seedScript);
        Assert.Contains("PermissionConfirmed", seedScript);
    }

    [Fact]
    public async Task Course_seed_runner_requires_explicit_student1_confirmation()
    {
        var seedScript = Path.Combine(FindRepositoryRoot(), "scripts", "seed-course-data.ps1");
        var startInfo = new ProcessStartInfo("pwsh")
        {
            RedirectStandardError = true,
            RedirectStandardOutput = true,
            UseShellExecute = false
        };
        foreach (var argument in new[]
        {
            "-NoProfile", "-File", seedScript,
            "-Database", "TrainingDB", "-ConfirmDatabase", "TrainingDB",
            "-SyntheticUserId", Guid.NewGuid().ToString(),
            "-SyntheticUsername", "student1", "-AllowStudent1",
            "-BackupConfirmed", "-PermissionConfirmed"
        })
        {
            startInfo.ArgumentList.Add(argument);
        }

        startInfo.Environment.Remove("TRAININGSYSTEM_COURSE_SEED_CONNECTION_STRING");
        startInfo.Environment.Remove("ConnectionStrings__TrainingSystem");
        using var process = Process.Start(startInfo)
            ?? throw new InvalidOperationException("Could not start the course seed runner.");
        var error = await process.StandardError.ReadToEndAsync();
        await process.WaitForExitAsync();

        Assert.NotEqual(0, process.ExitCode);
        Assert.Contains("Set the local course seed connection string", error);
    }

    [SqlServerCourseFact]
    public async Task Course_seed_runner_accepts_confirmed_local_connection_before_rejecting_missing_user()
    {
        var seedScript = Path.Combine(FindRepositoryRoot(), "scripts", "seed-course-data.ps1");
        var startInfo = new ProcessStartInfo("pwsh")
        {
            RedirectStandardError = true,
            RedirectStandardOutput = true,
            UseShellExecute = false
        };
        foreach (var argument in new[]
        {
            "-NoProfile", "-File", seedScript,
            "-Database", "TrainingDB-Test", "-ConfirmDatabase", "TrainingDB-Test",
            "-SyntheticUserId", Guid.NewGuid().ToString(),
            "-SyntheticUsername", $"course-demo-{Guid.NewGuid():N}",
            "-BackupConfirmed", "-PermissionConfirmed"
        })
        {
            startInfo.ArgumentList.Add(argument);
        }

        startInfo.Environment["TRAININGSYSTEM_COURSE_SEED_CONNECTION_STRING"] = GetTestConnectionString();
        using var process = Process.Start(startInfo)
            ?? throw new InvalidOperationException("Could not start the course seed runner.");
        var output = await process.StandardOutput.ReadToEndAsync();
        var error = await process.StandardError.ReadToEndAsync();
        await process.WaitForExitAsync();

        Assert.NotEqual(0, process.ExitCode);
        Assert.Contains("confirmed synthetic account does not match an existing user", output + error);
    }

    [SqlServerCourseFact]
    public async Task Course_seed_requires_confirmation_and_matching_identity_for_student1()
    {
        await using var db = await CreateDbContextAsync();
        var user = NewUser("student1");
        var seedSql = ReadCourseSeedSql();
        var allowedSeed = RenderCourseSeedSql(seedSql, "TrainingDB-Test", user.Id, user.Username, allowStudent1: true);
        var unconfirmedSeed = RenderCourseSeedSql(seedSql, "TrainingDB-Test", user.Id, user.Username);

        var unconfirmed = await Assert.ThrowsAsync<SqlException>(
            () => db.Database.ExecuteSqlRawAsync(unconfirmedSeed));
        Assert.Equal(51002, unconfirmed.Number);
        var missingUser = await Assert.ThrowsAsync<SqlException>(
            () => db.Database.ExecuteSqlRawAsync(allowedSeed));
        Assert.Equal(51003, missingUser.Number);

        await using var transaction = await db.Database.BeginTransactionAsync();
        db.Users.Add(user);
        await db.SaveChangesAsync();
        await db.Database.ExecuteSqlRawAsync(allowedSeed);
        Assert.Equal(24, await db.Courses.CountAsync(course => course.Title.StartsWith("课程中心演示课程 ")));
        Assert.Equal(20, await db.CourseEnrollments.CountAsync(enrollment => enrollment.UserId == user.Id));
        Assert.Equal(13, await db.CourseFavorites.CountAsync(favorite => favorite.UserId == user.Id));
        await transaction.RollbackAsync();
    }

    [SqlServerCourseFact]
    public async Task Course_seed_data_is_idempotent_and_rejects_unconfirmed_database_or_user()
    {
        await using var db = await CreateDbContextAsync();
        var syntheticUser = NewUser($"course-demo-{Guid.NewGuid():N}");
        var seedSql = ReadCourseSeedSql();

        await Assert.ThrowsAsync<SqlException>(
            () => db.Database.ExecuteSqlRawAsync(
                RenderCourseSeedSql(seedSql, "TrainingDB", syntheticUser.Id, syntheticUser.Username)));
        await Assert.ThrowsAsync<SqlException>(
            () => db.Database.ExecuteSqlRawAsync(
                RenderCourseSeedSql(seedSql, "TrainingDB-Test", syntheticUser.Id, $"course-demo-other-{Guid.NewGuid():N}")));
        Assert.Empty(await db.Courses.Where(course => course.Title.StartsWith("课程中心演示课程 ")).ToListAsync());

        await using var transaction = await db.Database.BeginTransactionAsync();
        db.Users.Add(syntheticUser);
        await db.SaveChangesAsync();

        var renderedSeed = RenderCourseSeedSql(seedSql, "TrainingDB-Test", syntheticUser.Id, syntheticUser.Username);
        await db.Database.ExecuteSqlRawAsync(renderedSeed);

        var seededCourses = await db.Courses
            .Where(course => course.Title.StartsWith("课程中心演示课程 "))
            .OrderBy(course => course.Title)
            .ToArrayAsync();
        Assert.Equal(24, seededCourses.Length);
        Assert.Equal(
            Enum.GetValues<CourseCategory>().OrderBy(category => category),
            seededCourses.Select(course => course.Category).Distinct().OrderBy(category => category));
        Assert.Equal(
            Enum.GetValues<CourseDifficulty>().OrderBy(difficulty => difficulty),
            seededCourses.Select(course => course.Difficulty).Distinct().OrderBy(difficulty => difficulty));
        foreach (var category in Enum.GetValues<CourseCategory>())
        {
            Assert.Equal(
                Enum.GetValues<CourseDifficulty>().OrderBy(difficulty => difficulty),
                seededCourses
                    .Where(course => course.Category == category)
                    .Select(course => course.Difficulty)
                    .Distinct()
                    .OrderBy(difficulty => difficulty));
        }

        Assert.Equal(4, seededCourses.Select(course => course.InstructorName).Distinct().Count());
        Assert.All(
            seededCourses,
            course => Assert.Contains("合成课程中心演示数据", course.Description));
        Assert.StartsWith("course-demo-", syntheticUser.Username);

        var courseIds = seededCourses.Select(course => course.Id).ToArray();
        var chapters = await db.CourseChapters
            .Where(chapter => courseIds.Contains(chapter.CourseId))
            .ToArrayAsync();
        var rootChapters = chapters.Where(chapter => chapter.ParentId is null).ToArray();
        Assert.Equal(48, rootChapters.Length);
        Assert.Equal(96, chapters.Length - rootChapters.Length);
        foreach (var course in seededCourses)
        {
            Assert.Equal(
                course.DurationMinutes,
                rootChapters.Where(chapter => chapter.CourseId == course.Id).Sum(chapter => chapter.DurationMinutes));
        }

        foreach (var chapter in rootChapters)
        {
            Assert.Equal(
                chapter.DurationMinutes,
                chapters.Where(child => child.ParentId == chapter.Id).Sum(child => child.DurationMinutes));
        }

        var enrollments = await db.CourseEnrollments
            .Where(enrollment => enrollment.UserId == syntheticUser.Id && courseIds.Contains(enrollment.CourseId))
            .OrderBy(enrollment => enrollment.CourseId)
            .Select(enrollment => new { enrollment.CourseId, enrollment.Status, enrollment.CompletedAt })
            .ToArrayAsync();
        var favorites = await db.CourseFavorites
            .Where(favorite => favorite.UserId == syntheticUser.Id && courseIds.Contains(favorite.CourseId))
            .OrderBy(favorite => favorite.CourseId)
            .Select(favorite => favorite.CourseId)
            .ToArrayAsync();
        Assert.Contains(enrollments, enrollment => enrollment.Status == EnrollmentStatus.InProgress);
        Assert.Contains(enrollments, enrollment => enrollment.Status == EnrollmentStatus.Completed && enrollment.CompletedAt.HasValue);
        Assert.Equal(20, enrollments.Length);
        Assert.Equal(14, enrollments.Count(enrollment => enrollment.Status == EnrollmentStatus.InProgress));
        Assert.Equal(6, enrollments.Count(enrollment => enrollment.Status == EnrollmentStatus.Completed));
        Assert.Equal(13, favorites.Length);
        Assert.Contains(enrollments, enrollment => favorites.Contains(enrollment.CourseId));
        var enrollmentCounts = await db.CourseEnrollments
            .Where(enrollment => enrollment.UserId == syntheticUser.Id && courseIds.Contains(enrollment.CourseId))
            .GroupBy(enrollment => enrollment.CourseId)
            .Select(group => group.Count())
            .ToArrayAsync();
        Assert.Contains(enrollmentCounts.GroupBy(count => count), group => group.Count() > 1);

        await db.Database.ExecuteSqlRawAsync(renderedSeed);

        Assert.Equal(24, await db.Courses.CountAsync(course => course.Title.StartsWith("课程中心演示课程 ")));
        Assert.Equal(144, await db.CourseChapters.CountAsync(chapter => courseIds.Contains(chapter.CourseId)));
        Assert.Equal(
            enrollments,
            await db.CourseEnrollments
                .Where(enrollment => enrollment.UserId == syntheticUser.Id && courseIds.Contains(enrollment.CourseId))
                .OrderBy(enrollment => enrollment.CourseId)
                .Select(enrollment => new { enrollment.CourseId, enrollment.Status, enrollment.CompletedAt })
                .ToArrayAsync());
        Assert.Equal(
            favorites,
            await db.CourseFavorites
                .Where(favorite => favorite.UserId == syntheticUser.Id && courseIds.Contains(favorite.CourseId))
                .OrderBy(favorite => favorite.CourseId)
                .Select(favorite => favorite.CourseId)
                .ToArrayAsync());

        await transaction.RollbackAsync();
    }

    [SqlServerCourseFact]
    public async Task Migration_from_empty_database_and_001_baseline_creates_course_tables()
    {
        var options = new DbContextOptionsBuilder<TrainingDbContext>()
            .UseSqlServer(GetTestConnectionString(), sqlServer => sqlServer.UseCompatibilityLevel(150))
            .Options;
        await using var db = new TrainingDbContext(options);
        var appliedMigrations = await db.Database.GetAppliedMigrationsAsync();

        if (!appliedMigrations.Contains(InitialMigration, StringComparer.Ordinal))
        {
            await db.Database.MigrateAsync(InitialMigration);
        }

        Assert.Contains(
            InitialMigration,
            await db.Database.GetAppliedMigrationsAsync(),
            StringComparer.Ordinal);

        await db.Database.MigrateAsync();

        Assert.True(await TableExistsAsync(db, "Courses"), "The course migration must create dbo.Courses.");
        Assert.True(await TableExistsAsync(db, "CourseChapters"), "The course migration must create dbo.CourseChapters.");
        Assert.True(await TableExistsAsync(db, "CourseEnrollments"), "The course migration must create dbo.CourseEnrollments.");
        Assert.True(await TableExistsAsync(db, "CourseFavorites"), "The course migration must create dbo.CourseFavorites.");
        Assert.Equal(400, await ColumnMaxLengthAsync(db, "Courses", "Title"));
        Assert.Equal(2000, await ColumnMaxLengthAsync(db, "Courses", "Description"));
        Assert.Equal("tinyint", await ColumnTypeAsync(db, "Courses", "Category"));
        Assert.Equal("datetime2", await ColumnTypeAsync(db, "CourseEnrollments", "EnrolledAt"));
        Assert.True(await HasUserCourseUniqueIndexAsync(db, "CourseEnrollments"));
        Assert.True(await HasUserCourseUniqueIndexAsync(db, "CourseFavorites"));
        Assert.Equal(6, await ForeignKeyCountAsync(db));

        var user = new User($"course-test-{Guid.NewGuid():N}", "合成学员", "synthetic-test-hash");
        var course = NewCourse();
        await using var transaction = await db.Database.BeginTransactionAsync();
        db.AddRange(user, course);
        await db.SaveChangesAsync();

        var enrollment = new CourseEnrollment(user.Id, course.Id);
        db.Add(enrollment);
        await db.SaveChangesAsync();

        var duplicateEnrollment = new CourseEnrollment(user.Id, course.Id);
        db.Add(duplicateEnrollment);
        await AssertConstraintViolationAsync(
            () => db.SaveChangesAsync(),
            [2601, 2627]);
        db.Entry(duplicateEnrollment).State = EntityState.Detached;

        var favorite = new CourseFavorite(user.Id, course.Id);
        db.Add(favorite);
        await db.SaveChangesAsync();

        var duplicateFavorite = new CourseFavorite(user.Id, course.Id);
        db.Add(duplicateFavorite);
        await AssertConstraintViolationAsync(
            () => db.SaveChangesAsync(),
            [2601, 2627]);
        db.Entry(duplicateFavorite).State = EntityState.Detached;

        var invalidCourseEnrollment = new CourseEnrollment(user.Id, Guid.NewGuid());
        db.Add(invalidCourseEnrollment);
        await AssertConstraintViolationAsync(() => db.SaveChangesAsync(), [547]);
        db.Entry(invalidCourseEnrollment).State = EntityState.Detached;

        await transaction.RollbackAsync();

        await using var verificationDb = new TrainingDbContext(options);
        Assert.False(await verificationDb.Set<Course>().AnyAsync(candidate => candidate.Id == course.Id));
    }

    [SqlServerCourseFact]
    public async Task Catalog_search_combines_filters_escapes_like_characters_and_keeps_global_counts()
    {
        await using var db = await CreateDbContextAsync();
        await using var transaction = await db.Database.BeginTransactionAsync();
        var currentUser = NewUser();
        var matchedByTitle = NewCourse(
            "安全检索 100%_ [A]\\intro",
            "讲师甲",
            CourseCategory.InformationSecurity,
            CourseDifficulty.Advanced,
            new DateTime(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc));
        var matchedByInstructor = NewCourse(
            "其他课程",
            "讲师 100%_ [A]\\intro",
            CourseCategory.InformationSecurity,
            CourseDifficulty.Advanced,
            new DateTime(2026, 11, 1, 0, 0, 0, DateTimeKind.Utc));
        var wrongCategory = NewCourse(
            "安全检索 100%_ [A]\\intro",
            "讲师乙",
            CourseCategory.SoftwareDevelopment,
            CourseDifficulty.Advanced,
            new DateTime(2026, 10, 1, 0, 0, 0, DateTimeKind.Utc));
        var wrongDifficulty = NewCourse(
            "安全检索 100%_ [A]\\intro",
            "讲师丙",
            CourseCategory.InformationSecurity,
            CourseDifficulty.Beginner,
            new DateTime(2026, 9, 1, 0, 0, 0, DateTimeKind.Utc));
        var otherCategory = NewCourse(
            "AI课程",
            "讲师丁",
            CourseCategory.AiDevelopment,
            CourseDifficulty.Beginner,
            new DateTime(2026, 8, 1, 0, 0, 0, DateTimeKind.Utc));
        db.AddRange(
            currentUser,
            matchedByTitle,
            matchedByInstructor,
            wrongCategory,
            wrongDifficulty,
            otherCategory,
            new CourseEnrollment(currentUser.Id, matchedByTitle.Id),
            new CourseFavorite(currentUser.Id, matchedByTitle.Id));
        await db.SaveChangesAsync();

        var result = await new CourseQueryStore(db).GetDirectoryAsync(
            currentUser.Id,
            new CourseDirectoryQuery(
                "100%_ [A]\\intro",
                CourseCategory.InformationSecurity,
                CourseDifficulty.Advanced,
                CourseSortOrder.Newest,
                1,
                12));

        Assert.True(
            result.Total == 2,
            $"Expected two combined matches, found {result.Total}: "
            + string.Join(", ", result.Items.Select(item => $"{item.Title} ({item.Category}/{item.Difficulty})")));
        Assert.Equal(1, result.Page);
        Assert.Equal(5, result.CategoryCounts.All);
        Assert.Equal(3, result.CategoryCounts.InformationSecurity);
        Assert.Equal(1, result.CategoryCounts.SoftwareDevelopment);
        Assert.Equal(1, result.CategoryCounts.AiDevelopment);
        var titleMatch = Assert.Single(result.Items, item => item.Id == matchedByTitle.Id);
        Assert.Equal(EnrollmentStatus.InProgress, titleMatch.EnrollmentStatus);
        Assert.True(titleMatch.IsFavorite);
        Assert.Contains(result.Items, item => item.Id == matchedByInstructor.Id);

        await transaction.RollbackAsync();
    }

    [SqlServerCourseFact]
    public async Task Catalog_sorting_is_stable_and_out_of_range_pages_return_the_last_page()
    {
        await using var db = await CreateDbContextAsync();
        await using var transaction = await db.Database.BeginTransactionAsync();
        var older = NewCourse(
            "旧课程",
            "讲师甲",
            CourseCategory.InformationSecurity,
            CourseDifficulty.Beginner,
            new DateTime(2026, 10, 1, 0, 0, 0, DateTimeKind.Utc));
        var newerFirst = NewCourse(
            "新课程甲",
            "讲师乙",
            CourseCategory.SoftwareDevelopment,
            CourseDifficulty.Intermediate,
            new DateTime(2026, 11, 1, 0, 0, 0, DateTimeKind.Utc));
        var newerSecond = NewCourse(
            "新课程乙",
            "讲师丙",
            CourseCategory.AiDevelopment,
            CourseDifficulty.Advanced,
            new DateTime(2026, 11, 1, 0, 0, 0, DateTimeKind.Utc));
        var learners = Enumerable.Range(0, 3).Select(index => NewUser($"query-user-{Guid.NewGuid():N}")).ToArray();
        db.AddRange(older, newerFirst, newerSecond);
        db.AddRange(learners);
        db.AddRange(
            new CourseEnrollment(learners[0].Id, older.Id),
            new CourseEnrollment(learners[1].Id, older.Id),
            new CourseEnrollment(learners[2].Id, newerFirst.Id));
        await db.SaveChangesAsync();

        var store = new CourseQueryStore(db);
        var newest = await store.GetDirectoryAsync(
            Guid.NewGuid(),
            new CourseDirectoryQuery(Sort: CourseSortOrder.Newest));
        var popular = await store.GetDirectoryAsync(
            Guid.NewGuid(),
            new CourseDirectoryQuery(Sort: CourseSortOrder.Popular));
        var lastPage = await store.GetDirectoryAsync(
            Guid.NewGuid(),
            new CourseDirectoryQuery(Sort: CourseSortOrder.Newest, Page: 99, Size: 2));

        var expectedNewestTies = await db.Courses
            .Where(course => course.CreatedAt == newerFirst.CreatedAt)
            .OrderBy(course => course.Id)
            .Select(course => course.Id)
            .ToArrayAsync();
        var expectedNewest = expectedNewestTies.Append(older.Id);
        var expectedPopular = await db.Courses
            .OrderByDescending(course => db.CourseEnrollments.Count(enrollment => enrollment.CourseId == course.Id))
            .ThenBy(course => course.Id)
            .Select(course => course.Id)
            .ToArrayAsync();
        Assert.Equal(expectedNewest, newest.Items.Select(item => item.Id));
        Assert.Equal(expectedPopular, popular.Items.Select(item => item.Id));
        Assert.Equal(2, lastPage.Page);
        Assert.Equal(2, lastPage.TotalPages);
        Assert.Equal(new[] { older.Id }, lastPage.Items.Select(item => item.Id));

        await transaction.RollbackAsync();
    }

    [SqlServerCourseFact]
    public async Task My_courses_searches_before_paging_and_keeps_full_tab_counts()
    {
        await using var db = await CreateDbContextAsync();
        await using var transaction = await db.Database.BeginTransactionAsync();
        var currentUser = NewUser();
        var otherUser = NewUser();
        var activeCourse = NewCourse("学习中课程", createdAt: new DateTime(2026, 11, 1, 0, 0, 0, DateTimeKind.Utc));
        var completedTarget = NewCourse("跨页目标课程", createdAt: new DateTime(2026, 9, 1, 0, 0, 0, DateTimeKind.Utc));
        var favoriteOnly = NewCourse("仅收藏课程", createdAt: new DateTime(2026, 10, 1, 0, 0, 0, DateTimeKind.Utc));
        var otherUserCourse = NewCourse("其他学员课程");
        var completedEnrollment = new CourseEnrollment(currentUser.Id, completedTarget.Id);
        completedEnrollment.MarkCompleted(new DateTime(2026, 11, 2, 0, 0, 0, DateTimeKind.Utc));
        db.AddRange(currentUser, otherUser, activeCourse, completedTarget, favoriteOnly, otherUserCourse);
        db.AddRange(
            new CourseEnrollment(currentUser.Id, activeCourse.Id),
            completedEnrollment,
            new CourseEnrollment(otherUser.Id, otherUserCourse.Id),
            new CourseFavorite(currentUser.Id, activeCourse.Id),
            new CourseFavorite(currentUser.Id, completedTarget.Id),
            new CourseFavorite(currentUser.Id, favoriteOnly.Id));
        await db.SaveChangesAsync();

        var store = new CourseQueryStore(db);
        var unfilteredLastPage = await store.GetMyCoursesAsync(
            currentUser.Id,
            new MyCoursesQuery(CourseCollectionTab.Favorites, 3, 1));
        var searched = await store.GetMyCoursesAsync(
            currentUser.Id,
            new MyCoursesQuery(CourseCollectionTab.Favorites, 1, 1, "跨页目标"));

        Assert.Equal(completedTarget.Id, Assert.Single(unfilteredLastPage.Items).Id);
        Assert.Equal(completedTarget.Id, Assert.Single(searched.Items).Id);
        Assert.Equal(3, searched.TabCounts.Favorites);
        Assert.Equal(1, searched.TabCounts.InProgress);
        Assert.Equal(1, searched.TabCounts.Completed);
        Assert.Equal(1, searched.Total);
        Assert.Equal(1, searched.Page);

        await transaction.RollbackAsync();
    }

    [SqlServerCourseFact]
    public async Task Course_detail_returns_chapter_tree_and_unique_enrollment_count()
    {
        await using var db = await CreateDbContextAsync();
        await using var transaction = await db.Database.BeginTransactionAsync();
        var currentUser = NewUser();
        var otherUser = NewUser();
        var course = NewCourse("详情课程");
        var chapter = new CourseChapter(course, "第一章", 1, 30);
        var lesson = new CourseChapter(course, "第一节", 1, 30, chapter);
        db.AddRange(
            currentUser,
            otherUser,
            course,
            new CourseEnrollment(currentUser.Id, course.Id),
            new CourseEnrollment(otherUser.Id, course.Id),
            new CourseFavorite(currentUser.Id, course.Id));
        await db.SaveChangesAsync();

        var result = await new CourseQueryStore(db).GetDetailAsync(currentUser.Id, course.Id);

        Assert.NotNull(result);
        Assert.Equal(2, result.EnrollmentCount);
        Assert.Equal(EnrollmentStatus.InProgress, result.EnrollmentStatus);
        Assert.True(result.IsFavorite);
        var root = Assert.Single(result.Chapters);
        Assert.Equal(chapter.Id, root.Id);
        Assert.Equal(lesson.Id, Assert.Single(root.Children).Id);

        await transaction.RollbackAsync();
    }

    [SqlServerCourseFact]
    public async Task Concurrent_enrollment_and_favorite_writes_are_idempotent_and_user_scoped()
    {
        var options = CreateDbContextOptions();
        var currentUser = NewUser();
        var otherUser = NewUser();
        var course = NewCourse("并发课程");

        await using (var setupDb = new TrainingDbContext(options))
        {
            await setupDb.Database.MigrateAsync();
            setupDb.AddRange(currentUser, otherUser, course);
            await setupDb.SaveChangesAsync();
        }

        try
        {
            var enrollments = await Task.WhenAll(
                Enumerable.Range(0, 8).Select(async _ =>
                {
                    await using var db = new TrainingDbContext(options);
                    return await new CourseCommandStore(db).EnrollAsync(currentUser.Id, course.Id);
                }));

            Assert.All(enrollments, enrollment => Assert.Equal(EnrollmentStatus.InProgress, enrollment.Status));
            Assert.Single(enrollments.Select(enrollment => enrollment.Id).Distinct());

            await using (var completionDb = new TrainingDbContext(options))
            {
                var enrollment = await completionDb.CourseEnrollments
                    .SingleAsync(candidate =>
                        candidate.UserId == currentUser.Id && candidate.CourseId == course.Id);
                enrollment.MarkCompleted(new DateTime(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc));
                await completionDb.SaveChangesAsync();
            }

            await using var repeatedEnrollmentDb = new TrainingDbContext(options);
            var repeatedEnrollment = await new CourseCommandStore(repeatedEnrollmentDb)
                .EnrollAsync(currentUser.Id, course.Id);
            Assert.Equal(EnrollmentStatus.Completed, repeatedEnrollment.Status);

            var favoriteResults = await Task.WhenAll(
                Enumerable.Range(0, 8).Select(async _ =>
                {
                    await using var db = new TrainingDbContext(options);
                    return await new CourseCommandStore(db).SetFavoriteAsync(currentUser.Id, course.Id, true);
                }));
            Assert.All(favoriteResults, Assert.True);

            await using (var favoriteDb = new TrainingDbContext(options))
            {
                await new CourseCommandStore(favoriteDb).SetFavoriteAsync(otherUser.Id, course.Id, true);
            }

            await using (var removeFavoriteDb = new TrainingDbContext(options))
            {
                await new CourseCommandStore(removeFavoriteDb).SetFavoriteAsync(currentUser.Id, course.Id, false);
            }

            await using var verificationDb = new TrainingDbContext(options);
            Assert.Equal(
                1,
                await verificationDb.CourseEnrollments.CountAsync(enrollment =>
                    enrollment.UserId == currentUser.Id
                    && enrollment.CourseId == course.Id
                    && enrollment.Status == EnrollmentStatus.Completed));
            Assert.Equal(
                1,
                await verificationDb.CourseFavorites.CountAsync(favorite =>
                    favorite.UserId == otherUser.Id && favorite.CourseId == course.Id));
            Assert.Equal(
                0,
                await verificationDb.CourseFavorites.CountAsync(favorite =>
                    favorite.UserId == currentUser.Id && favorite.CourseId == course.Id));
        }
        finally
        {
            await DeleteTestCourseAndUsersAsync(options, course.Id, currentUser.Id, otherUser.Id);
        }
    }

    [SqlServerCourseFact]
    public async Task Enrollment_and_favorite_commands_reject_missing_courses_without_partial_writes()
    {
        var options = CreateDbContextOptions();
        var user = NewUser();
        await using (var setupDb = new TrainingDbContext(options))
        {
            await setupDb.Database.MigrateAsync();
            setupDb.Users.Add(user);
            await setupDb.SaveChangesAsync();
        }

        try
        {
            var missingCourseId = Guid.NewGuid();
            await using var commandDb = new TrainingDbContext(options);
            var commandStore = new CourseCommandStore(commandDb);

            await Assert.ThrowsAsync<KeyNotFoundException>(
                () => commandStore.EnrollAsync(user.Id, missingCourseId));
            await Assert.ThrowsAsync<KeyNotFoundException>(
                () => commandStore.SetFavoriteAsync(user.Id, missingCourseId, true));

            await using var verificationDb = new TrainingDbContext(options);
            Assert.Empty(await verificationDb.CourseEnrollments.ToListAsync());
            Assert.Empty(await verificationDb.CourseFavorites.ToListAsync());
        }
        finally
        {
            await DeleteTestCourseAndUsersAsync(options, null, user.Id);
        }
    }

    private static Course NewCourse()
    {
        return new Course(
            "合成课程",
            "仅用于隔离数据库测试",
            null,
            "合成讲师",
            CourseCategory.InformationSecurity,
            CourseDifficulty.Beginner,
            new DateTime(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc),
            30);
    }

    private static Course NewCourse(
        string title,
        string instructorName = "合成讲师",
        CourseCategory category = CourseCategory.InformationSecurity,
        CourseDifficulty difficulty = CourseDifficulty.Beginner,
        DateTime? createdAt = null)
    {
        return new Course(
            title,
            "仅用于隔离数据库测试",
            null,
            instructorName,
            category,
            difficulty,
            createdAt ?? new DateTime(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc),
            30);
    }

    private static User NewUser(string? username = null)
    {
        return new User(username ?? $"course-query-{Guid.NewGuid():N}", "合成学员", "synthetic-test-hash");
    }

    private static string FindRepositoryRoot()
    {
        for (var directory = new DirectoryInfo(AppContext.BaseDirectory);
             directory is not null;
             directory = directory.Parent)
        {
            if (File.Exists(Path.Combine(directory.FullName, "AGENTS.md")))
            {
                return directory.FullName;
            }
        }

        throw new DirectoryNotFoundException("Could not locate the repository root.");
    }

    private static string ReadCourseSeedSql()
    {
        return File.ReadAllText(Path.Combine(FindRepositoryRoot(), "refs", "database", "CourseSeedData.sql"));
    }

    private static string RenderCourseSeedSql(
        string seedSql,
        string targetDatabase,
        Guid syntheticUserId,
        string syntheticUsername,
        bool allowStudent1 = false)
    {
        return seedSql
            .Replace(":on error exit", string.Empty, StringComparison.Ordinal)
            .Replace("$(TargetDatabase)", targetDatabase, StringComparison.Ordinal)
            .Replace("$(SyntheticUserId)", syntheticUserId.ToString(), StringComparison.Ordinal)
            .Replace("$(SyntheticUsername)", syntheticUsername, StringComparison.Ordinal)
            .Replace("$(AllowStudent1)", allowStudent1 ? "1" : "0", StringComparison.Ordinal);
    }

    private static async Task<TrainingDbContext> CreateDbContextAsync()
    {
        var db = new TrainingDbContext(CreateDbContextOptions());
        await db.Database.MigrateAsync();
        return db;
    }

    private static DbContextOptions<TrainingDbContext> CreateDbContextOptions()
    {
        return new DbContextOptionsBuilder<TrainingDbContext>()
            .UseSqlServer(GetTestConnectionString(), sqlServer => sqlServer.UseCompatibilityLevel(150))
            .Options;
    }

    private static async Task DeleteTestCourseAndUsersAsync(
        DbContextOptions<TrainingDbContext> options,
        Guid? courseId,
        params Guid[] userIds)
    {
        await using var db = new TrainingDbContext(options);
        var course = courseId is { } id
            ? await db.Courses.SingleOrDefaultAsync(candidate => candidate.Id == id)
            : null;
        if (course is not null)
        {
            db.Courses.Remove(course);
        }

        var users = await db.Users.Where(user => userIds.Contains(user.Id)).ToListAsync();
        db.Users.RemoveRange(users);
        await db.SaveChangesAsync();
    }

    private static async Task<bool> TableExistsAsync(TrainingDbContext db, string tableName)
    {
        var connection = await OpenConnectionAsync(db);
        await using var command = connection.CreateCommand();
        command.CommandText = "SELECT CASE WHEN OBJECT_ID(@tableName, N'U') IS NULL THEN 0 ELSE 1 END;";
        command.Parameters.AddWithValue("@tableName", $"dbo.{tableName}");

        return Convert.ToInt32(await command.ExecuteScalarAsync()) == 1;
    }

    private static async Task<int> ColumnMaxLengthAsync(TrainingDbContext db, string tableName, string columnName)
    {
        var connection = await OpenConnectionAsync(db);
        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT max_length
            FROM sys.columns
            WHERE object_id = OBJECT_ID(@tableName, N'U') AND name = @columnName;
            """;
        command.Parameters.AddWithValue("@tableName", $"dbo.{tableName}");
        command.Parameters.AddWithValue("@columnName", columnName);
        return Convert.ToInt32(await command.ExecuteScalarAsync());
    }

    private static async Task<string?> ColumnTypeAsync(TrainingDbContext db, string tableName, string columnName)
    {
        var connection = await OpenConnectionAsync(db);
        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT TYPE_NAME(system_type_id)
            FROM sys.columns
            WHERE object_id = OBJECT_ID(@tableName, N'U') AND name = @columnName;
            """;
        command.Parameters.AddWithValue("@tableName", $"dbo.{tableName}");
        command.Parameters.AddWithValue("@columnName", columnName);
        return (string?)await command.ExecuteScalarAsync();
    }

    private static async Task<bool> HasUserCourseUniqueIndexAsync(TrainingDbContext db, string tableName)
    {
        var connection = await OpenConnectionAsync(db);
        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT COUNT(*)
            FROM sys.indexes AS i
            WHERE i.object_id = OBJECT_ID(@tableName, N'U')
              AND i.is_unique = 1
              AND (
                    SELECT COUNT(*)
                    FROM sys.index_columns AS ic
                    INNER JOIN sys.columns AS c
                        ON c.object_id = ic.object_id AND c.column_id = ic.column_id
                    WHERE ic.object_id = i.object_id
                      AND ic.index_id = i.index_id
                      AND ic.key_ordinal > 0
                      AND c.name IN (N'UserId', N'CourseId')
                  ) = 2
              AND (
                    SELECT COUNT(*)
                    FROM sys.index_columns AS ic
                    WHERE ic.object_id = i.object_id
                      AND ic.index_id = i.index_id
                      AND ic.key_ordinal > 0
                  ) = 2;
            """;
        command.Parameters.AddWithValue("@tableName", $"dbo.{tableName}");
        return Convert.ToInt32(await command.ExecuteScalarAsync()) > 0;
    }

    private static async Task<int> ForeignKeyCountAsync(TrainingDbContext db)
    {
        var connection = await OpenConnectionAsync(db);
        await using var command = connection.CreateCommand();
        command.CommandText = """
            SELECT COUNT(*)
            FROM sys.foreign_keys
            WHERE parent_object_id IN (
                OBJECT_ID(N'dbo.CourseChapters', N'U'),
                OBJECT_ID(N'dbo.CourseEnrollments', N'U'),
                OBJECT_ID(N'dbo.CourseFavorites', N'U'));
            """;
        return Convert.ToInt32(await command.ExecuteScalarAsync());
    }

    private static async Task<SqlConnection> OpenConnectionAsync(TrainingDbContext db)
    {
        var connection = (SqlConnection)db.Database.GetDbConnection();
        if (connection.State != System.Data.ConnectionState.Open)
        {
            await connection.OpenAsync();
        }

        return connection;
    }

    private static async Task AssertConstraintViolationAsync(
        Func<Task<int>> saveChanges,
        IReadOnlyCollection<int> expectedNumbers)
    {
        var exception = await Assert.ThrowsAsync<DbUpdateException>(async () => await saveChanges());
        var sqlException = Assert.IsType<SqlException>(exception.GetBaseException());
        Assert.Contains(sqlException.Number, expectedNumbers);
    }

    private static string GetTestConnectionString()
    {
        var value = Environment.GetEnvironmentVariable("TRAININGSYSTEM_COURSE_TEST_CONNECTION_STRING");
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new InvalidOperationException(
                "Set TRAININGSYSTEM_COURSE_TEST_CONNECTION_STRING to the authorized isolated TrainingDB-Test connection.");
        }

        var connection = new SqlConnectionStringBuilder(value);
        if (!string.Equals(connection.InitialCatalog, "TrainingDB-Test", StringComparison.OrdinalIgnoreCase)
            || !connection.IntegratedSecurity
            || !string.IsNullOrEmpty(connection.Password)
            || !string.Equals(connection.DataSource, "localhost", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "Course SQL Server tests require localhost, Windows Integrated Authentication, and the isolated TrainingDB-Test database.");
        }

        return connection.ConnectionString;
    }

    private sealed class SqlServerCourseFactAttribute : FactAttribute
    {
        public SqlServerCourseFactAttribute()
        {
            if (string.IsNullOrWhiteSpace(
                    Environment.GetEnvironmentVariable("TRAININGSYSTEM_COURSE_TEST_CONNECTION_STRING")))
            {
                Skip = "Course SQL Server tests require TRAININGSYSTEM_COURSE_TEST_CONNECTION_STRING.";
            }
        }
    }
}
