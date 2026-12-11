using FluentValidation;

namespace Pey.Modules.Identity.Features.Refresh;

internal sealed class RefreshValidator : AbstractValidator<RefreshCommand>
{
    public RefreshValidator()
    {
        // Our tokens are 86 characters; the limit stops someone from making us hash huge strings.
        RuleFor(x => x.RefreshToken).NotEmpty().MaximumLength(200).WithName("Yenileme anahtarı");
    }
}
