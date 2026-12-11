using FluentValidation;

namespace Pey.Modules.Identity.Features.ConfirmEmail;

internal sealed class ConfirmEmailValidator : AbstractValidator<ConfirmEmailCommand>
{
    public ConfirmEmailValidator()
    {
        RuleFor(x => x.UserId).NotEmpty().WithName("Kullanıcı");

        // Real tokens are a few hundred characters; the limit stops oversized input early.
        RuleFor(x => x.Token).NotEmpty().MaximumLength(1000).WithName("Doğrulama kodu");
    }
}
