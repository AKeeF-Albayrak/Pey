using Pey.Modules.Auctions.Features.GetAuctions;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.GetWatchlist;

internal sealed record GetWatchlistQuery(
    Guid UserId,
    int Page,
    int PageSize) : IQuery<PagedResponse<AuctionListItem>>;
