using FluentValidation;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.EntityFrameworkCore;
using TrainingSystem.Api.Contracts;
using TrainingSystem.Api.Contracts.Courses;
using TrainingSystem.Api.Errors;
using TrainingSystem.Api.Middleware;
using TrainingSystem.Api.Validation;
using TrainingSystem.Api.Validation.Courses;
using TrainingSystem.Application.Abstractions;
using TrainingSystem.Application.Authentication;
using TrainingSystem.Application.Courses;
using TrainingSystem.Domain.Organization.Repositories;
using TrainingSystem.Infrastructure.Identity;
using TrainingSystem.Infrastructure.Persistence;
using TrainingSystem.Infrastructure.Persistence.Courses;
using TrainingSystem.Infrastructure.Repositories;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-XSRF-TOKEN";
    options.Cookie.Name = "XSRF-TOKEN";
    options.Cookie.HttpOnly = false;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
});
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();
builder.Services.AddSingleton(TimeProvider.System);

builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "Training.Auth";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        options.ExpireTimeSpan = TimeSpan.FromHours(8);
        options.SlidingExpiration = true;
        options.LoginPath = "/api/auth/unauthorized";
        options.AccessDeniedPath = "/api/auth/forbidden";
        options.Events = new CookieAuthenticationEvents
        {
            OnRedirectToLogin = context =>
                ApiProblemDetails.WriteAsync(context.HttpContext, StatusCodes.Status401Unauthorized,
                    "未认证", "请先登录后再访问此资源。"),
            OnRedirectToAccessDenied = context =>
                ApiProblemDetails.WriteAsync(context.HttpContext, StatusCodes.Status403Forbidden,
                    "无权限", "当前用户没有访问此资源的权限。")
        };
    });
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("student", policy =>
        policy.RequireAuthenticatedUser().RequireRole("student"));
});

var connectionString = builder.Configuration.GetConnectionString("TrainingSystem");
if (!string.IsNullOrWhiteSpace(connectionString))
{
    builder.Services.AddDbContext<TrainingDbContext>(options =>
        options.UseSqlServer(connectionString, sqlServer => sqlServer.UseCompatibilityLevel(150)));
}
else if (!builder.Environment.IsEnvironment("Testing"))
{
    throw new InvalidOperationException(
        "Set ConnectionStrings:TrainingSystem in user secrets or the local environment.");
}

builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IRoleRepository, RoleRepository>();
builder.Services.AddScoped<IDepartmentRepository, DepartmentRepository>();
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddSingleton<IPasswordHashService, PasswordHashService>();
builder.Services.AddScoped<LoginService>();
builder.Services.AddScoped<IValidator<LoginRequest>, LoginRequestValidator>();
builder.Services.AddScoped<IValidator<CourseDirectoryRequest>, CourseDirectoryRequestValidator>();
builder.Services.AddScoped<IValidator<MyCoursesRequest>, MyCoursesRequestValidator>();
builder.Services.AddScoped<IValidator<SetCourseFavoriteRequest>, SetCourseFavoriteRequestValidator>();
builder.Services.AddScoped<CourseQueries>();
builder.Services.AddScoped<CourseCommands>();
builder.Services.AddScoped<CourseQueryStore>();
builder.Services.AddScoped<CourseCommandStore>();
builder.Services.AddScoped<ICourseStore, CourseStoreAdapter>();

var app = builder.Build();

app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthentication();
app.UseMiddleware<AntiforgeryMiddleware>();
app.UseAuthorization();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapControllers();
app.MapGet("/health", () => Results.Ok(new { status = "Healthy" }));
app.MapFallback("/api/{**path}", context =>
    ApiProblemDetails.WriteAsync(
        context,
        StatusCodes.Status404NotFound,
        "未找到资源",
        "请求的 API 路径不存在。"));
app.MapFallbackToFile("app/index.html");

app.Run();

public partial class Program
{
}
