using FluentValidation;

namespace Pey.Modules.Identity.Features.Register;

internal sealed class RegisterValidator : AbstractValidator<RegisterCommand>
{
    public RegisterValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256).WithName("E-posta");
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(100).WithName("Ad soyad");

        // Only presence is checked here; the password rules live in AddIdentityCore (IdentityModule)
        // and are enforced by UserManager.CreateAsync, so they are defined in one place.
        RuleFor(x => x.Password).NotEmpty().WithName("Şifre");
    }
}
