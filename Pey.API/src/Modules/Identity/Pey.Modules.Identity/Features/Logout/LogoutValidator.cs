using FluentValidation;

namespace Pey.Modules.Identity.Features.Logout;

internal sealed class LogoutValidator : AbstractValidator<LogoutCommand>
{
    public LogoutValidator()
    {
        // Same limit as refresh: our tokens are 86 characters.
        RuleFor(x => x.RefreshToken).NotEmpty().MaximumLength(200).WithName("Yenileme anahtarı");
    }
}
