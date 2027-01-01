using FluentValidation;

namespace Pey.Modules.Auctions.Features.CreateImageUploadUrl;

internal sealed class CreateImageUploadUrlValidator : AbstractValidator<CreateImageUploadUrlCommand>
{
    private const int MaxSizeInMegabytes = 5;

    // SVG is an image too, but it can contain scripts, so it stays out.
    private static readonly string[] AllowedContentTypes = ["image/jpeg", "image/png", "image/webp"];

    public CreateImageUploadUrlValidator()
    {
        RuleFor(x => x.ContentType)
            .Must(contentType => AllowedContentTypes.Contains(contentType))
            .WithMessage("Fotoğraf JPEG, PNG veya WebP olmalı.");

        RuleFor(x => x.Size)
            .InclusiveBetween(1, MaxSizeInMegabytes * 1024 * 1024)
            .WithMessage($"Fotoğraf en fazla {MaxSizeInMegabytes} MB olabilir.");
    }
}
