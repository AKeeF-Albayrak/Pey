using FluentValidation;

namespace Pey.Modules.Identity.Features.ResendConfirmation;

internal sealed class ResendConfirmationValidator : AbstractValidator<ResendConfirmationCommand>
{
    public ResendConfirmationValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256).WithName("E-posta");
    }
}
