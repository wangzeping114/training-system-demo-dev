using FluentValidation;
using TrainingSystem.Api.Contracts;

namespace TrainingSystem.Api.Validation;

public sealed class LoginRequestValidator : AbstractValidator<LoginRequest>
{
    public LoginRequestValidator()
    {
        RuleFor(request => request.Username)
            .NotEmpty()
            .MaximumLength(64);
        RuleFor(request => request.Password)
            .NotEmpty()
            .MinimumLength(6);
        RuleFor(request => request.RememberMe)
            .NotNull();
    }
}
