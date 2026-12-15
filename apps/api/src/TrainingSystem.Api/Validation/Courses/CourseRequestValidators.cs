using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Mvc;
using TrainingSystem.Api.Contracts.Courses;

namespace TrainingSystem.Api.Validation.Courses;

public sealed class CourseDirectoryRequestValidator : AbstractValidator<CourseDirectoryRequest>
{
    public CourseDirectoryRequestValidator()
    {
        RuleFor(request => request.Keyword)
            .Must(keyword => string.IsNullOrWhiteSpace(keyword) || keyword.Trim().Length <= 100)
            .OverridePropertyName("keyword")
            .WithMessage("关键词最多为 100 个字符。");
        RuleFor(request => request.Category)
            .Must(value => string.IsNullOrEmpty(value) || value is "info" or "software" or "ai")
            .OverridePropertyName("category")
            .WithMessage("分类值无效。");
        RuleFor(request => request.Difficulty)
            .Must(value => string.IsNullOrEmpty(value) || value is "basic" or "mid" or "advanced")
            .OverridePropertyName("difficulty")
            .WithMessage("难度值无效。");
        RuleFor(request => request.Sort)
            .Must(value => string.IsNullOrEmpty(value) || value is "newest" or "popular")
            .OverridePropertyName("sort")
            .WithMessage("排序值无效。");
    }
}

public sealed class MyCoursesRequestValidator : AbstractValidator<MyCoursesRequest>
{
    public MyCoursesRequestValidator()
    {
        RuleFor(request => request.Tab)
            .Must(value => string.IsNullOrEmpty(value) || value is "studying" or "completed" or "favorite")
            .OverridePropertyName("tab")
            .WithMessage("课程标签值无效。");
        RuleFor(request => request.Keyword)
            .Must(keyword => string.IsNullOrWhiteSpace(keyword) || keyword.Trim().Length <= 100)
            .OverridePropertyName("keyword")
            .WithMessage("关键词最多为 100 个字符。");
    }
}

public sealed class SetCourseFavoriteRequestValidator : AbstractValidator<SetCourseFavoriteRequest>
{
    public SetCourseFavoriteRequestValidator()
    {
        RuleFor(request => request.IsFavorite)
            .NotNull()
            .OverridePropertyName("isFavorite")
            .WithMessage("必须指定收藏状态。");
    }
}

internal static class CourseRequestValidation
{
    public static ObjectResult ToProblemDetails(HttpContext context, ValidationResult validation)
    {
        var errors = validation.Errors
            .GroupBy(error => error.PropertyName, StringComparer.Ordinal)
            .ToDictionary(
                group => group.Key,
                group => group.Select(error => error.ErrorMessage).ToArray(),
                StringComparer.Ordinal);
        var problem = new ValidationProblemDetails(errors)
        {
            Status = StatusCodes.Status400BadRequest,
            Title = "请求校验失败",
            Detail = "请修正请求中的输入项后重试。",
            Instance = context.Request.Path
        };
        problem.Extensions["traceId"] = context.TraceIdentifier;
        return new ObjectResult(problem)
        {
            StatusCode = StatusCodes.Status400BadRequest,
            ContentTypes = { "application/problem+json" }
        };
    }
}
