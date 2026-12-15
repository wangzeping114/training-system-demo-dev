using System.Security.Claims;
using FluentValidation;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TrainingSystem.Api.Contracts;
using TrainingSystem.Api.Errors;
using TrainingSystem.Application.Authentication;

namespace TrainingSystem.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(
    LoginService loginService,
    IValidator<LoginRequest> loginValidator,
    TimeProvider timeProvider) : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("login")]
    [ProducesResponseType<ApiResponse<AuthenticatedUser>>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login(
        [FromBody] LoginRequest request,
        CancellationToken cancellationToken)
    {
        var validation = await loginValidator.ValidateAsync(request, cancellationToken);
        if (!validation.IsValid)
        {
            var problem = new ValidationProblemDetails(
                validation.ToDictionary())
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "请求校验失败",
                Detail = "请修正表单中的输入项后重试。",
                Instance = HttpContext.Request.Path
            };
            problem.Extensions["traceId"] = HttpContext.TraceIdentifier;
            return new ObjectResult(problem)
            {
                StatusCode = StatusCodes.Status400BadRequest,
                ContentTypes = { "application/problem+json" }
            };
        }

        var result = await loginService.LoginAsync(
            request.Username!,
            request.Password!,
            cancellationToken);
        if (!result.Succeeded || result.User is null)
        {
            return new ObjectResult(ApiProblemDetails.Create(
                HttpContext,
                StatusCodes.Status401Unauthorized,
                "登录失败",
                "用户名或密码错误。"))
            {
                StatusCode = StatusCodes.Status401Unauthorized,
                ContentTypes = { "application/problem+json" }
            };
        }

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, result.User.Id.ToString()),
            new(ClaimTypes.Name, result.User.DisplayName)
        };
        claims.AddRange(result.User.Roles.Select(role => new Claim(ClaimTypes.Role, role)));

        var properties = new AuthenticationProperties
        {
            IsPersistent = request.RememberMe is true,
            AllowRefresh = request.RememberMe is not true
        };
        if (request.RememberMe is true)
        {
            properties.ExpiresUtc = timeProvider.GetUtcNow().AddDays(30);
        }

        await HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(new ClaimsIdentity(
                claims,
                CookieAuthenticationDefaults.AuthenticationScheme)),
            properties);

        return Ok(new ApiResponse<AuthenticatedUser>(result.User));
    }

    [Authorize(Policy = "student")]
    [HttpGet("me")]
    [ProducesResponseType<ApiResponse<AuthenticatedUser>>(StatusCodes.Status200OK)]
    public ActionResult<ApiResponse<AuthenticatedUser>> GetCurrentUser()
    {
        var idValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(idValue, out var id))
        {
            return Unauthorized(ApiProblemDetails.Create(
                HttpContext,
                StatusCodes.Status401Unauthorized,
                "未认证",
                "请先登录后再访问此资源。"));
        }

        var currentUser = new AuthenticatedUser(
            id,
            User.FindFirstValue(ClaimTypes.Name) ?? string.Empty,
            User.FindAll(ClaimTypes.Role)
                .Select(claim => claim.Value)
                .Distinct(StringComparer.Ordinal)
                .Order(StringComparer.Ordinal)
                .ToArray());
        return Ok(new ApiResponse<AuthenticatedUser>(currentUser));
    }

    [Authorize(Policy = "student")]
    [HttpPost("logout")]
    [ProducesResponseType<ApiResponse<object>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<ApiResponse<object>>> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return Ok(new ApiResponse<object>(null));
    }
}
