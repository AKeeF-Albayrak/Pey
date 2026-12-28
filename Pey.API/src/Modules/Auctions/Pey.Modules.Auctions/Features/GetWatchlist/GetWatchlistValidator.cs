using FluentValidation;

namespace Pey.Modules.Auctions.Features.GetWatchlist;

internal sealed class GetWatchlistValidator : AbstractValidator<GetWatchlistQuery>
{
    // Same limits, for the same reasons, as in GetAuctionsValidator.
    private const int MaxPage = 10_000;
    private const int MaxPageSize = 50;

    public GetWatchlistValidator()
    {
        RuleFor(x => x.Page)
            .InclusiveBetween(1, MaxPage)
            .WithMessage($"Sayfa numarası 1 ile {MaxPage} arasında olmalı.");

        RuleFor(x => x.PageSize)
            .InclusiveBetween(1, MaxPageSize)
            .WithMessage($"Sayfa boyutu 1 ile {MaxPageSize} arasında olmalı.");
    }
}
