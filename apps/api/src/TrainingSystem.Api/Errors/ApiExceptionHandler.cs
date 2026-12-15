using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Diagnostics;

namespace TrainingSystem.Api.Errors;

public sealed class ApiExceptionHandler(ILogger<ApiExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        var isAntiforgeryFailure = exception is AntiforgeryValidationException;
        var status = isAntiforgeryFailure
            ? StatusCodes.Status400BadRequest
            : StatusCodes.Status500InternalServerError;
        var title = isAntiforgeryFailure ? "请求无效" : "服务器错误";
        var detail = isAntiforgeryFailure
            ? "防伪令牌缺失或无效。"
            : "服务器无法完成此请求。请稍后重试。";

        if (!isAntiforgeryFailure)
        {
            logger.LogError(
                "Unhandled request failure. TraceId: {TraceId}, ExceptionType: {ExceptionType}",
                httpContext.TraceIdentifier,
                exception.GetType().Name);
        }

        await ApiProblemDetails.WriteAsync(httpContext, status, title, detail, cancellationToken);
        return true;
    }
}
