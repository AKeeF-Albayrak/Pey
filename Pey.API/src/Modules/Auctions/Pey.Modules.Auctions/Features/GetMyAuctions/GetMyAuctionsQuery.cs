using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Features.GetAuctions;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.GetMyAuctions;

// Returns the same AuctionListItem as the public list, because the frontend shows the same card.
// If this page ever needs a field that visitors must not see, give it its own record instead.
internal sealed record GetMyAuctionsQuery(
    Guid SellerId,
    int Page,
    int PageSize,
    AuctionStatus? Status) : IQuery<PagedResponse<AuctionListItem>>;
