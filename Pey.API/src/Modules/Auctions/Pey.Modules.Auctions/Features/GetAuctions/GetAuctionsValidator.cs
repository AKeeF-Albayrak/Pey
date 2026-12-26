using FluentValidation;
using Pey.Modules.Auctions.Domain;

namespace Pey.Modules.Auctions.Features.GetAuctions;

// Queries go through the same ValidationBehavior as commands, so the handler never sees bad values.
internal sealed class GetAuctionsValidator : AbstractValidator<GetAuctionsQuery>
{
    private const int MaxPage = 10_000;
    private const int MaxPageSize = 50;

    public GetAuctionsValidator()
    {
        // The upper limit protects the handler's (Page - 1) * PageSize: with a huge page number the
        // result overflows int, turns negative, and PostgreSQL rejects the negative OFFSET (a 500).
        RuleFor(x => x.Page)
            .InclusiveBetween(1, MaxPage)
            .WithMessage($"Sayfa numarası 1 ile {MaxPage} arasında olmalı.");

        // Without an upper limit, ?pageSize=1000000 would let anyone load the whole table into
        // memory with one anonymous request.
        RuleFor(x => x.PageSize)
            .InclusiveBetween(1, MaxPageSize)
            .WithMessage($"Sayfa boyutu 1 ile {MaxPageSize} arasında olmalı.");

        // An allow-list: only the statuses named here are public. If a new status is added to the
        // enum later, it stays hidden until someone adds it here on purpose.
        RuleFor(x => x.Status)
            .Must(status => status is null
                or AuctionStatus.Scheduled
                or AuctionStatus.Active
                or AuctionStatus.Ended)
            .WithMessage("Durum yalnızca Scheduled, Active veya Ended olabilir.");
    }
}
