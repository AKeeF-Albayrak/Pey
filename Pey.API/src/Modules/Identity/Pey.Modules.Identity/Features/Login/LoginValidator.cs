using FluentValidation;

namespace Pey.Modules.Identity.Features.Login;

internal sealed class LoginValidator : AbstractValidator<LoginCommand>
{
    public LoginValidator()
    {
        // No format or password-rule checks: a wrong value simply fails as invalid credentials.
        RuleFor(x => x.Email).NotEmpty().WithName("E-posta");
        RuleFor(x => x.Password).NotEmpty().WithName("Şifre");
    }
}
