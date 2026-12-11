using FluentValidation;

namespace Pey.Modules.Identity.Features.UpdateProfile;

internal sealed class UpdateProfileValidator : AbstractValidator<UpdateProfileCommand>
{
    public UpdateProfileValidator()
    {
        // Same rule as registration and the column length (UserConfiguration).
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(100).WithName("Ad soyad");
    }
}
