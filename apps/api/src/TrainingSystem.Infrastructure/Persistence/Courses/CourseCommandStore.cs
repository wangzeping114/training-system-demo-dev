using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Infrastructure.Persistence.Courses;

public sealed class CourseCommandStore(TrainingDbContext dbContext)
{
    public async Task<CourseEnrollment> EnrollAsync(
        Guid currentUserId,
        Guid courseId,
        CancellationToken cancellationToken = default)
    {
        await EnsureCourseExistsAsync(courseId, cancellationToken);

        var existingEnrollment = await dbContext.CourseEnrollments
            .SingleOrDefaultAsync(
                enrollment => enrollment.UserId == currentUserId && enrollment.CourseId == courseId,
                cancellationToken);
        if (existingEnrollment is not null)
        {
            existingEnrollment.Enroll();
            return existingEnrollment;
        }

        var enrollment = new CourseEnrollment(currentUserId, courseId);
        dbContext.CourseEnrollments.Add(enrollment);

        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
            return enrollment;
        }
        catch (DbUpdateException exception) when (IsUniqueViolation(exception))
        {
            dbContext.Entry(enrollment).State = EntityState.Detached;
            return await dbContext.CourseEnrollments
                .AsNoTracking()
                .SingleAsync(
                    existing => existing.UserId == currentUserId && existing.CourseId == courseId,
                    cancellationToken);
        }
    }

    public async Task<bool> SetFavoriteAsync(
        Guid currentUserId,
        Guid courseId,
        bool isFavorite,
        CancellationToken cancellationToken = default)
    {
        await EnsureCourseExistsAsync(courseId, cancellationToken);

        var existingFavorite = await dbContext.CourseFavorites
            .SingleOrDefaultAsync(
                favorite => favorite.UserId == currentUserId && favorite.CourseId == courseId,
                cancellationToken);
        if (isFavorite)
        {
            if (existingFavorite is not null)
            {
                return true;
            }

            var favorite = new CourseFavorite(currentUserId, courseId);
            dbContext.CourseFavorites.Add(favorite);
            try
            {
                await dbContext.SaveChangesAsync(cancellationToken);
                return true;
            }
            catch (DbUpdateException exception) when (IsUniqueViolation(exception))
            {
                dbContext.Entry(favorite).State = EntityState.Detached;
                return await dbContext.CourseFavorites
                    .AsNoTracking()
                    .AnyAsync(
                        existing => existing.UserId == currentUserId && existing.CourseId == courseId,
                        cancellationToken);
            }
        }

        if (existingFavorite is null)
        {
            return false;
        }

        dbContext.CourseFavorites.Remove(existingFavorite);
        await dbContext.SaveChangesAsync(cancellationToken);
        return false;
    }

    private async Task EnsureCourseExistsAsync(Guid courseId, CancellationToken cancellationToken)
    {
        if (!await dbContext.Courses.AnyAsync(course => course.Id == courseId, cancellationToken))
        {
            throw new KeyNotFoundException("Course was not found.");
        }
    }

    private static bool IsUniqueViolation(DbUpdateException exception)
    {
        return exception.GetBaseException() is SqlException { Number: 2601 or 2627 };
    }
}
