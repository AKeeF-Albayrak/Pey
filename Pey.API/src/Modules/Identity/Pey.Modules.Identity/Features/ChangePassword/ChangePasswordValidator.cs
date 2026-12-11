using FluentValidation;

namespace Pey.Modules.Identity.Features.ChangePassword;

internal sealed class ChangePasswordValidator : AbstractValidator<ChangePasswordCommand>
{
    public ChangePasswordValidator()
    {
        RuleFor(x => x.CurrentPassword).NotEmpty().WithName("Mevcut şifre");

        // The password rules themselves are enforced by UserManager (see IdentityModule).
        RuleFor(x => x.NewPassword)
            .NotEmpty()
            .NotEqual(x => x.CurrentPassword)
            .WithMessage("Yeni şifre mevcut şifreyle aynı olamaz.")
            // WithName covers the whole rule; WithMessage only the check right before it.
            .WithName("Yeni şifre");
    }
}
