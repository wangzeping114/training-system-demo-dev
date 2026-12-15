:on error exit

SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE @ExpectedDatabase sysname = N'$(TargetDatabase)';
IF DB_NAME() <> @ExpectedDatabase
    THROW 51000, 'Course seed target does not match the confirmed database.', 1;

DECLARE @SyntheticUserId uniqueidentifier = TRY_CONVERT(uniqueidentifier, N'$(SyntheticUserId)');
DECLARE @SyntheticUsername nvarchar(64) = N'$(SyntheticUsername)';
DECLARE @AllowStudent1 bit = TRY_CONVERT(bit, N'$(AllowStudent1)');

IF @SyntheticUserId IS NULL
    THROW 51001, 'A valid synthetic user ID is required.', 1;

IF @AllowStudent1 IS NULL
    OR NOT (
        (@SyntheticUsername LIKE N'course-demo-[A-Za-z0-9]%'
            AND @SyntheticUsername NOT LIKE N'%[^A-Za-z0-9-]%'
            AND LEN(@SyntheticUsername) <= 64
            AND @AllowStudent1 = 0)
        OR (@SyntheticUsername COLLATE Latin1_General_100_BIN2 = N'student1'
            AND @AllowStudent1 = 1
            AND DB_NAME() IN (N'TrainingDB', N'TrainingDB-Test'))
    )
    THROW 51002, 'A confirmed synthetic demo account is required.', 1;

IF NOT EXISTS (
    SELECT 1
    FROM dbo.Users
    WHERE Id = @SyntheticUserId
      AND Username = @SyntheticUsername
)
    THROW 51003, 'The confirmed synthetic account does not match an existing user.', 1;

DECLARE @Courses TABLE
(
    CourseNumber int NOT NULL PRIMARY KEY,
    Id uniqueidentifier NOT NULL UNIQUE,
    Title nvarchar(200) NOT NULL,
    InstructorName nvarchar(128) NOT NULL,
    Category tinyint NOT NULL,
    Difficulty tinyint NOT NULL,
    CreatedAt datetime2 NOT NULL,
    DurationMinutes int NOT NULL
);

INSERT INTO @Courses (CourseNumber, Id, Title, InstructorName, Category, Difficulty, CreatedAt, DurationMinutes)
VALUES
    (1, '20020020-0000-4000-8000-000000000001', N'课程中心演示课程 01 - 安全基础', N'林澄', 1, 1, '2026-11-30T00:00:00', 60),
    (2, '20020020-0000-4000-8000-000000000002', N'课程中心演示课程 02 - C# 入门', N'周远', 2, 1, '2026-11-29T00:00:00', 75),
    (3, '20020020-0000-4000-8000-000000000003', N'课程中心演示课程 03 - AI 概览', N'陈敏', 3, 1, '2026-11-28T00:00:00', 90),
    (4, '20020020-0000-4000-8000-000000000004', N'课程中心演示课程 04 - 隐私保护', N'何安', 1, 2, '2026-11-27T00:00:00', 105),
    (5, '20020020-0000-4000-8000-000000000005', N'课程中心演示课程 05 - Web 开发', N'林澄', 2, 2, '2026-11-26T00:00:00', 120),
    (6, '20020020-0000-4000-8000-000000000006', N'课程中心演示课程 06 - 提示设计', N'周远', 3, 2, '2026-11-25T00:00:00', 135),
    (7, '20020020-0000-4000-8000-000000000007', N'课程中心演示课程 07 - 安全开发', N'陈敏', 1, 3, '2026-11-24T00:00:00', 150),
    (8, '20020020-0000-4000-8000-000000000008', N'课程中心演示课程 08 - API 设计', N'何安', 2, 3, '2026-11-23T00:00:00', 165),
    (9, '20020020-0000-4000-8000-000000000009', N'课程中心演示课程 09 - 机器学习', N'林澄', 3, 3, '2026-11-22T00:00:00', 180),
    (10, '20020020-0000-4000-8000-000000000010', N'课程中心演示课程 10 - 威胁建模', N'周远', 1, 1, '2026-11-21T00:00:00', 195),
    (11, '20020020-0000-4000-8000-000000000011', N'课程中心演示课程 11 - 数据访问', N'陈敏', 2, 1, '2026-11-20T00:00:00', 210),
    (12, '20020020-0000-4000-8000-000000000012', N'课程中心演示课程 12 - 模型评估', N'何安', 3, 1, '2026-11-19T00:00:00', 225),
    (13, '20020020-0000-4000-8000-000000000013', N'课程中心演示课程 13 - 身份认证', N'林澄', 1, 2, '2026-11-18T00:00:00', 240),
    (14, '20020020-0000-4000-8000-000000000014', N'课程中心演示课程 14 - 测试策略', N'周远', 2, 2, '2026-11-17T00:00:00', 255),
    (15, '20020020-0000-4000-8000-000000000015', N'课程中心演示课程 15 - 检索增强', N'陈敏', 3, 2, '2026-11-16T00:00:00', 270),
    (16, '20020020-0000-4000-8000-000000000016', N'课程中心演示课程 16 - 安全审计', N'何安', 1, 3, '2026-11-15T00:00:00', 285),
    (17, '20020020-0000-4000-8000-000000000017', N'课程中心演示课程 17 - 前端工程', N'林澄', 2, 3, '2026-11-14T00:00:00', 300),
    (18, '20020020-0000-4000-8000-000000000018', N'课程中心演示课程 18 - 生成式 AI', N'周远', 3, 3, '2026-11-13T00:00:00', 315),
    (19, '20020020-0000-4000-8000-000000000019', N'课程中心演示课程 19 - 网络防护', N'陈敏', 1, 1, '2026-11-12T00:00:00', 330),
    (20, '20020020-0000-4000-8000-000000000020', N'课程中心演示课程 20 - .NET 服务', N'何安', 2, 1, '2026-11-11T00:00:00', 345),
    (21, '20020020-0000-4000-8000-000000000021', N'课程中心演示课程 21 - AI 责任实践', N'林澄', 3, 1, '2026-11-10T00:00:00', 360),
    (22, '20020020-0000-4000-8000-000000000022', N'课程中心演示课程 22 - 安全响应', N'周远', 1, 2, '2026-11-09T00:00:00', 375),
    (23, '20020020-0000-4000-8000-000000000023', N'课程中心演示课程 23 - 性能诊断', N'陈敏', 2, 2, '2026-11-08T00:00:00', 390),
    (24, '20020020-0000-4000-8000-000000000024', N'课程中心演示课程 24 - AI 工作流', N'何安', 3, 2, '2026-11-07T00:00:00', 405);

IF EXISTS (
    SELECT 1
    FROM dbo.Courses AS existing
    INNER JOIN @Courses AS seed ON seed.Id = existing.Id
    WHERE existing.Title NOT LIKE N'课程中心演示课程 %'
)
    THROW 51004, 'A reserved course seed ID is already used by a non-demo course.', 1;

BEGIN TRY
    BEGIN TRANSACTION;

    UPDATE existing
    SET Title = seed.Title,
        Description = N'合成课程中心演示数据，仅用于界面与验收验证，不代表正式课程或真实学习记录。',
        CoverImageUrl = NULL,
        InstructorName = seed.InstructorName,
        Category = seed.Category,
        Difficulty = seed.Difficulty,
        CreatedAt = seed.CreatedAt,
        DurationMinutes = seed.DurationMinutes
    FROM dbo.Courses AS existing
    INNER JOIN @Courses AS seed ON seed.Id = existing.Id;

    INSERT INTO dbo.Courses (Id, Title, Description, CoverImageUrl, InstructorName, Category, Difficulty, CreatedAt, DurationMinutes)
    SELECT seed.Id,
           seed.Title,
           N'合成课程中心演示数据，仅用于界面与验收验证，不代表正式课程或真实学习记录。',
           NULL,
           seed.InstructorName,
           seed.Category,
           seed.Difficulty,
           seed.CreatedAt,
           seed.DurationMinutes
    FROM @Courses AS seed
    WHERE NOT EXISTS (
        SELECT 1
        FROM dbo.Courses AS existing WITH (UPDLOCK, HOLDLOCK)
        WHERE existing.Id = seed.Id
    );

    DECLARE @RootChapters TABLE
    (
        CourseId uniqueidentifier NOT NULL,
        Title nvarchar(200) NOT NULL,
        SortOrder int NOT NULL,
        DurationMinutes int NOT NULL
    );

    INSERT INTO @RootChapters (CourseId, Title, SortOrder, DurationMinutes)
    SELECT course.Id, chapter.Title, chapter.SortOrder, chapter.DurationMinutes
    FROM @Courses AS course
    CROSS APPLY (VALUES
        (N'第1章 核心知识', 1, course.DurationMinutes / 2),
        (N'第2章 实践应用', 2, course.DurationMinutes - course.DurationMinutes / 2)
    ) AS chapter(Title, SortOrder, DurationMinutes);

    UPDATE existing
    SET SortOrder = seed.SortOrder,
        DurationMinutes = seed.DurationMinutes
    FROM dbo.CourseChapters AS existing
    INNER JOIN @RootChapters AS seed
        ON seed.CourseId = existing.CourseId
       AND seed.Title = existing.Title
    WHERE existing.ParentId IS NULL;

    INSERT INTO dbo.CourseChapters (Id, CourseId, ParentId, Title, SortOrder, DurationMinutes)
    SELECT NEWID(), seed.CourseId, NULL, seed.Title, seed.SortOrder, seed.DurationMinutes
    FROM @RootChapters AS seed
    WHERE NOT EXISTS (
        SELECT 1
        FROM dbo.CourseChapters AS existing WITH (UPDLOCK, HOLDLOCK)
        WHERE existing.CourseId = seed.CourseId
          AND existing.ParentId IS NULL
          AND existing.Title = seed.Title
    );

    DECLARE @Lessons TABLE
    (
        CourseId uniqueidentifier NOT NULL,
        ParentTitle nvarchar(200) NOT NULL,
        Title nvarchar(200) NOT NULL,
        SortOrder int NOT NULL,
        DurationMinutes int NOT NULL
    );

    INSERT INTO @Lessons (CourseId, ParentTitle, Title, SortOrder, DurationMinutes)
    SELECT course.Id,
           chapter.Title,
           lesson.Title,
           lesson.SortOrder,
           lesson.DurationMinutes
    FROM @Courses AS course
    CROSS APPLY (VALUES
        (N'第1章 核心知识', course.DurationMinutes / 2),
        (N'第2章 实践应用', course.DurationMinutes - course.DurationMinutes / 2)
    ) AS chapter(Title, DurationMinutes)
    CROSS APPLY (VALUES
        (N'知识框架', 1, chapter.DurationMinutes / 2),
        (N'案例练习', 2, chapter.DurationMinutes - chapter.DurationMinutes / 2)
    ) AS lesson(Title, SortOrder, DurationMinutes);

    UPDATE existing
    SET SortOrder = seed.SortOrder,
        DurationMinutes = seed.DurationMinutes
    FROM dbo.CourseChapters AS existing
    INNER JOIN dbo.CourseChapters AS parent
        ON parent.CourseId = existing.CourseId
       AND parent.Id = existing.ParentId
    INNER JOIN @Lessons AS seed
        ON seed.CourseId = existing.CourseId
       AND seed.ParentTitle = parent.Title
       AND seed.Title = existing.Title;

    INSERT INTO dbo.CourseChapters (Id, CourseId, ParentId, Title, SortOrder, DurationMinutes)
    SELECT NEWID(), seed.CourseId, parent.Id, seed.Title, seed.SortOrder, seed.DurationMinutes
    FROM @Lessons AS seed
    INNER JOIN dbo.CourseChapters AS parent
        ON parent.CourseId = seed.CourseId
       AND parent.ParentId IS NULL
       AND parent.Title = seed.ParentTitle
    WHERE NOT EXISTS (
        SELECT 1
        FROM dbo.CourseChapters AS existing WITH (UPDLOCK, HOLDLOCK)
        WHERE existing.CourseId = seed.CourseId
          AND existing.ParentId = parent.Id
          AND existing.Title = seed.Title
    );

    DECLARE @Enrollments TABLE
    (
        CourseNumber int NOT NULL PRIMARY KEY,
        Status tinyint NOT NULL,
        CompletedAt datetime2 NULL
    );

    INSERT INTO @Enrollments (CourseNumber, Status, CompletedAt)
    VALUES
        (1, 1, NULL), (2, 1, NULL), (3, 1, NULL), (4, 1, NULL),
        (5, 1, NULL), (6, 1, NULL), (7, 1, NULL), (8, 1, NULL),
        (9, 1, NULL), (10, 1, NULL), (11, 1, NULL), (12, 1, NULL),
        (13, 1, NULL), (14, 1, NULL),
        (15, 2, '2026-12-01T00:00:00'), (16, 2, '2026-12-01T00:00:00'),
        (17, 2, '2026-12-01T00:00:00'), (18, 2, '2026-12-01T00:00:00'),
        (19, 2, '2026-12-01T00:00:00'), (20, 2, '2026-12-01T00:00:00');

    UPDATE existing
    SET Status = seed.Status,
        CompletedAt = seed.CompletedAt,
        EnrolledAt = '2026-10-01T00:00:00'
    FROM dbo.CourseEnrollments AS existing
    INNER JOIN @Courses AS course ON course.Id = existing.CourseId
    INNER JOIN @Enrollments AS seed ON seed.CourseNumber = course.CourseNumber
    WHERE existing.UserId = @SyntheticUserId;

    INSERT INTO dbo.CourseEnrollments (Id, UserId, CourseId, EnrolledAt, CompletedAt, Status)
    SELECT NEWID(), @SyntheticUserId, course.Id, '2026-10-01T00:00:00', seed.CompletedAt, seed.Status
    FROM @Enrollments AS seed
    INNER JOIN @Courses AS course ON course.CourseNumber = seed.CourseNumber
    WHERE NOT EXISTS (
        SELECT 1
        FROM dbo.CourseEnrollments AS existing WITH (UPDLOCK, HOLDLOCK)
        WHERE existing.UserId = @SyntheticUserId
          AND existing.CourseId = course.Id
    );

    DECLARE @Favorites TABLE (CourseNumber int NOT NULL PRIMARY KEY);
    INSERT INTO @Favorites (CourseNumber)
    VALUES (2), (4), (6), (8), (10), (12), (14), (16), (18), (20), (22), (23), (24);

    UPDATE existing
    SET CreatedAt = '2026-10-01T00:00:00'
    FROM dbo.CourseFavorites AS existing
    INNER JOIN @Courses AS course ON course.Id = existing.CourseId
    INNER JOIN @Favorites AS seed ON seed.CourseNumber = course.CourseNumber
    WHERE existing.UserId = @SyntheticUserId;

    INSERT INTO dbo.CourseFavorites (Id, UserId, CourseId, CreatedAt)
    SELECT NEWID(), @SyntheticUserId, course.Id, '2026-10-01T00:00:00'
    FROM @Favorites AS seed
    INNER JOIN @Courses AS course ON course.CourseNumber = seed.CourseNumber
    WHERE NOT EXISTS (
        SELECT 1
        FROM dbo.CourseFavorites AS existing WITH (UPDLOCK, HOLDLOCK)
        WHERE existing.UserId = @SyntheticUserId
          AND existing.CourseId = course.Id
    );

    COMMIT TRANSACTION;
    PRINT N'Course center demo seed completed.';
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0
        ROLLBACK TRANSACTION;
    THROW;
END CATCH;
