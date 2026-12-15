using Microsoft.AspNetCore.Antiforgery;
using TrainingSystem.Api.Errors;

namespace TrainingSystem.Api.Middleware;

public sealed class AntiforgeryMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context, IAntiforgery antiforgery)
    {
        var isSafeMethod = HttpMethods.IsGet(context.Request.Method)
            || HttpMethods.IsHead(context.Request.Method)
            || HttpMethods.IsOptions(context.Request.Method)
            || HttpMethods.IsTrace(context.Request.Method);
        if (!isSafeMethod && context.Request.Path.StartsWithSegments("/api"))
        {
            try
            {
                await antiforgery.ValidateRequestAsync(context);
            }
            catch (AntiforgeryValidationException)
            {
                await ApiProblemDetails.WriteAsync(
                    context,
                    StatusCodes.Status400BadRequest,
                    "请求无效",
                    "防伪令牌缺失或无效。");
                return;
            }
        }

        await next(context);
    }
}
