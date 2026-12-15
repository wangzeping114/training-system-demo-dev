using System.Security.Claims;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TrainingSystem.Api.Contracts;
using TrainingSystem.Api.Contracts.Courses;
using TrainingSystem.Api.Errors;
using TrainingSystem.Api.Validation.Courses;
using TrainingSystem.Application.Courses;
using TrainingSystem.Domain.Courses;

namespace TrainingSystem.Api.Controllers;

[ApiController]
[Authorize(Policy = "student")]
[Route("api/courses")]
public sealed class CoursesController(
    CourseQueries courseQueries,
    CourseCommands courseCommands,
    IValidator<CourseDirectoryRequest> directoryValidator,
    IValidator<SetCourseFavoriteRequest> favoriteValidator) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<ApiResponse<CourseDirectoryResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetDirectory(
        [FromQuery] CourseDirectoryRequest request,
        CancellationToken cancellationToken)
    {
        var validation = await directoryValidator.ValidateAsync(request, cancellationToken);
        if (!validation.IsValid)
        {
            return CourseRequestValidation.ToProblemDetails(HttpContext, validation);
        }

        if (!TryGetCurrentUserId(out var currentUserId))
        {
            return CurrentUserUnauthorized();
        }

        var query = new CourseDirectoryQuery(
            request.Keyword,
            ParseCategory(request.Category),
            ParseDifficulty(request.Difficulty),
            ParseSort(request.Sort),
            request.Page ?? 1,
            request.Size ?? 12);
        var result = await courseQueries.GetDirectoryAsync(currentUserId, query, cancellationToken);
        var response = new CourseDirectoryResponse(
            result.Items.Select(CourseResponseMapping.ToResponse).ToArray(),
            result.Page,
            result.Size,
            result.Total,
            result.TotalPages,
            new CourseCategoryCountsResponse(
                result.CategoryCounts.All,
                result.CategoryCounts.InformationSecurity,
                result.CategoryCounts.SoftwareDevelopment,
                result.CategoryCounts.AiDevelopment));
        return Ok(new ApiResponse<CourseDirectoryResponse>(response));
    }

    [HttpGet("{courseId:guid}")]
    [ProducesResponseType<ApiResponse<CourseDetailResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetDetail(Guid courseId, CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var currentUserId))
        {
            return CurrentUserUnauthorized();
        }

        var detail = await courseQueries.GetDetailAsync(currentUserId, courseId, cancellationToken);
        if (detail is null)
        {
            return ProblemResult(StatusCodes.Status404NotFound, "未找到课程", "请求的课程不存在。");
        }

        return Ok(new ApiResponse<CourseDetailResponse>(CourseResponseMapping.ToResponse(detail)));
    }

    [HttpPost("{courseId:guid}/enrollment")]
    [ProducesResponseType<ApiResponse<CourseEnrollmentResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Enroll(Guid courseId, CancellationToken cancellationToken)
    {
        if (!TryGetCurrentUserId(out var currentUserId))
        {
            return CurrentUserUnauthorized();
        }

        var enrollment = await courseCommands.EnrollAsync(currentUserId, courseId, cancellationToken);
        var response = new CourseEnrollmentResponse(
            enrollment.CourseId,
            CourseResponseMapping.EnrollmentStatusLabel(enrollment.Status),
            UtcOffset(enrollment.EnrolledAt),
            enrollment.CompletedAt is { } completedAt ? UtcOffset(completedAt) : null);
        return Ok(new ApiResponse<CourseEnrollmentResponse>(response));
    }

    [HttpPut("{courseId:guid}/favorite")]
    [ProducesResponseType<ApiResponse<CourseFavoriteResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> SetFavorite(
        Guid courseId,
        [FromBody] SetCourseFavoriteRequest request,
        CancellationToken cancellationToken)
    {
        var validation = await favoriteValidator.ValidateAsync(request, cancellationToken);
        if (!validation.IsValid)
        {
            return CourseRequestValidation.ToProblemDetails(HttpContext, validation);
        }

        if (!TryGetCurrentUserId(out var currentUserId))
        {
            return CurrentUserUnauthorized();
        }

        var isFavorite = await courseCommands.SetFavoriteAsync(
            currentUserId,
            courseId,
            request.IsFavorite!.Value,
            cancellationToken);
        return Ok(new ApiResponse<CourseFavoriteResponse>(new CourseFavoriteResponse(isFavorite)));
    }

    private bool TryGetCurrentUserId(out Guid currentUserId)
    {
        return Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out currentUserId)
            && currentUserId != Guid.Empty;
    }

    private ObjectResult CurrentUserUnauthorized()
    {
        return ProblemResult(StatusCodes.Status401Unauthorized, "未认证", "请先登录后再访问此资源。");
    }

    private ObjectResult ProblemResult(int status, string title, string detail)
    {
        return new ObjectResult(ApiProblemDetails.Create(HttpContext, status, title, detail))
        {
            StatusCode = status,
            ContentTypes = { "application/problem+json" }
        };
    }

    private static CourseCategory? ParseCategory(string? value)
    {
        return value switch
        {
            null or "" => null,
            "info" => CourseCategory.InformationSecurity,
            "software" => CourseCategory.SoftwareDevelopment,
            "ai" => CourseCategory.AiDevelopment,
            _ => throw new InvalidOperationException("Validated course category was not recognized.")
        };
    }

    private static CourseDifficulty? ParseDifficulty(string? value)
    {
        return value switch
        {
            null or "" => null,
            "basic" => CourseDifficulty.Beginner,
            "mid" => CourseDifficulty.Intermediate,
            "advanced" => CourseDifficulty.Advanced,
            _ => throw new InvalidOperationException("Validated course difficulty was not recognized.")
        };
    }

    private static CourseSortOrder ParseSort(string? value)
    {
        return value switch
        {
            null or "" or "newest" => CourseSortOrder.Newest,
            "popular" => CourseSortOrder.Popular,
            _ => throw new InvalidOperationException("Validated course sort was not recognized.")
        };
    }

    private static DateTimeOffset UtcOffset(DateTime value)
    {
        return new DateTimeOffset(DateTime.SpecifyKind(value, DateTimeKind.Utc));
    }
}
