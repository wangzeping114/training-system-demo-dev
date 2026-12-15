using System.Security.Claims;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TrainingSystem.Api.Contracts;
using TrainingSystem.Api.Contracts.Courses;
using TrainingSystem.Api.Errors;
using TrainingSystem.Api.Validation.Courses;
using TrainingSystem.Application.Courses;

namespace TrainingSystem.Api.Controllers;

[ApiController]
[Authorize(Policy = "student")]
[Route("api/me/courses")]
public sealed class MeCoursesController(
    CourseQueries courseQueries,
    IValidator<MyCoursesRequest> requestValidator) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<ApiResponse<MyCoursesResponse>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status403Forbidden)]
    public async Task<IActionResult> GetMyCourses(
        [FromQuery] MyCoursesRequest request,
        CancellationToken cancellationToken)
    {
        var validation = await requestValidator.ValidateAsync(request, cancellationToken);
        if (!validation.IsValid)
        {
            return CourseRequestValidation.ToProblemDetails(HttpContext, validation);
        }

        if (!Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var currentUserId)
            || currentUserId == Guid.Empty)
        {
            return new ObjectResult(ApiProblemDetails.Create(
                HttpContext,
                StatusCodes.Status401Unauthorized,
                "未认证",
                "请先登录后再访问此资源。"))
            {
                StatusCode = StatusCodes.Status401Unauthorized,
                ContentTypes = { "application/problem+json" }
            };
        }

        var query = new MyCoursesQuery(
            ParseTab(request.Tab),
            request.Page ?? 1,
            request.Size ?? 12,
            request.Keyword);
        var result = await courseQueries.GetMyCoursesAsync(currentUserId, query, cancellationToken);
        var response = new MyCoursesResponse(
            result.Items.Select(CourseResponseMapping.ToResponse).ToArray(),
            result.Page,
            result.Size,
            result.Total,
            result.TotalPages,
            new CourseTabCountsResponse(
                result.TabCounts.InProgress,
                result.TabCounts.Completed,
                result.TabCounts.Favorites));
        return Ok(new ApiResponse<MyCoursesResponse>(response));
    }

    private static CourseCollectionTab ParseTab(string? value)
    {
        return value switch
        {
            null or "" or "studying" => CourseCollectionTab.InProgress,
            "completed" => CourseCollectionTab.Completed,
            "favorite" => CourseCollectionTab.Favorites,
            _ => throw new InvalidOperationException("Validated course tab was not recognized.")
        };
    }
}
