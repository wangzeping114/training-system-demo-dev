SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'TrainingDB'
BEGIN
    THROW 51000, 'SeedData.sql is restricted to the TrainingDB database.', 1;
END;

DECLARE @PasswordHash NVARCHAR(512) = N'__STUDENT_PASSWORD_HASH_RUNTIME__';

IF NULLIF(@PasswordHash, N'') IS NULL
   OR LEN(@PasswordHash) < 50
BEGIN
    THROW 51001, 'A runtime-generated StudentPasswordHash is required.', 1;
END;

SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;

BEGIN TRY
    BEGIN TRANSACTION;

    DECLARE @RoleId UNIQUEIDENTIFIER;
    SELECT @RoleId = Id
    FROM dbo.Roles WITH (UPDLOCK, HOLDLOCK)
    WHERE Code = N'student';

    IF @RoleId IS NULL
    BEGIN
        SET @RoleId = NEWID();
        INSERT INTO dbo.Roles (Id, Code, Name)
        VALUES (@RoleId, N'student', N'Student');
    END
    ELSE IF NOT EXISTS (
        SELECT 1
        FROM dbo.Roles
        WHERE Id = @RoleId
          AND Name = N'Student'
    )
    BEGIN
        UPDATE dbo.Roles
        SET Name = N'Student'
        WHERE Id = @RoleId;
    END;

    DECLARE @DepartmentId UNIQUEIDENTIFIER;
    SELECT @DepartmentId = Id
    FROM dbo.Departments WITH (UPDLOCK, HOLDLOCK)
    WHERE Name = N'数字创新研究中心';

    IF @DepartmentId IS NULL
    BEGIN
        SET @DepartmentId = NEWID();
        INSERT INTO dbo.Departments (Id, Name, ParentId)
        VALUES (@DepartmentId, N'数字创新研究中心', NULL);
    END;

    DECLARE @UserId UNIQUEIDENTIFIER;
    SELECT @UserId = Id
    FROM dbo.Users WITH (UPDLOCK, HOLDLOCK)
    WHERE Username = N'student1';

    IF @UserId IS NULL
    BEGIN
        SET @UserId = NEWID();
        INSERT INTO dbo.Users (Id, Username, DisplayName, PasswordHash)
        VALUES (@UserId, N'student1', N'测试学员', @PasswordHash);
    END
    ELSE
    BEGIN
        UPDATE dbo.Users
        SET DisplayName = N'测试学员'
        WHERE Id = @UserId
          AND DisplayName <> N'测试学员';
    END;

    IF NOT EXISTS (
        SELECT 1
        FROM dbo.UserRoles WITH (UPDLOCK, HOLDLOCK)
        WHERE UserId = @UserId
          AND RoleId = @RoleId
    )
    BEGIN
        INSERT INTO dbo.UserRoles (UserId, RoleId)
        VALUES (@UserId, @RoleId);
    END;

    IF NOT EXISTS (
        SELECT 1
        FROM dbo.UserDepartments WITH (UPDLOCK, HOLDLOCK)
        WHERE UserId = @UserId
          AND DepartmentId = @DepartmentId
    )
    BEGIN
        INSERT INTO dbo.UserDepartments (UserId, DepartmentId)
        VALUES (@UserId, @DepartmentId);
    END;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0
    BEGIN
        ROLLBACK TRANSACTION;
    END;

    THROW;
END CATCH;

SELECT
    userRecord.Username,
    userRecord.DisplayName,
    roleRecord.Name AS RoleName,
    departmentRecord.Name AS DepartmentName
FROM dbo.Users AS userRecord
INNER JOIN dbo.UserRoles AS userRole
    ON userRole.UserId = userRecord.Id
INNER JOIN dbo.Roles AS roleRecord
    ON roleRecord.Id = userRole.RoleId
INNER JOIN dbo.UserDepartments AS userDepartment
    ON userDepartment.UserId = userRecord.Id
INNER JOIN dbo.Departments AS departmentRecord
    ON departmentRecord.Id = userDepartment.DepartmentId
WHERE userRecord.Username = N'student1'
  AND roleRecord.Code = N'student'
  AND departmentRecord.Name = N'数字创新研究中心';
