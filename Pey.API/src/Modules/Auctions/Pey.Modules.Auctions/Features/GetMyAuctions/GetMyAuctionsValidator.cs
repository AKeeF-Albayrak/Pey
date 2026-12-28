using FluentValidation;

namespace Pey.Modules.Auctions.Features.GetMyAuctions;

internal sealed class GetMyAuctionsValidator : AbstractValidator<GetMyAuctionsQuery>
{
    // Same limits, for the same reasons, as in GetAuctionsValidator.
    private const int MaxPage = 10_000;
    private const int MaxPageSize = 50;

    public GetMyAuctionsValidator()
    {
        RuleFor(x => x.Page)
            .InclusiveBetween(1, MaxPage)
            .WithMessage($"Sayfa numarası 1 ile {MaxPage} arasında olmalı.");

        RuleFor(x => x.PageSize)
            .InclusiveBetween(1, MaxPageSize)
            .WithMessage($"Sayfa boyutu 1 ile {MaxPageSize} arasında olmalı.");

        // No allow-list like the public one: sellers may see every status of their own auctions.
        // Still needed, because C# accepts any number as an enum: ?status=99 would get through.
        RuleFor(x => x.Status)
            .IsInEnum()
            .WithMessage("Geçersiz durum.");
    }
}
