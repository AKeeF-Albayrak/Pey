using Pey.Modules.Auctions.Domain;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.GetAuctions;

// The nullable parameters are optional filters: null means "the caller did not filter by this".
internal sealed record GetAuctionsQuery(
    int Page,
    int PageSize,
    Guid? CategoryId,
    AuctionStatus? Status) : IQuery<PagedResponse<AuctionListItem>>;

// One card on the listing page. Lighter than GetAuctionQueryResponse on purpose: a description can be
// 5000 characters, and sending 20 of them that nobody reads on this page would only slow it down.
internal sealed record AuctionListItem(
    Guid Id,
    string Title,
    string CategoryName,
    decimal CurrentPrice,
    decimal? BuyNowPrice,
    int BidCount,
    AuctionStatus Status,
    DateTimeOffset StartsAt,
    DateTimeOffset EndsAt,
    string? ImageUrl); // The first photo; null if there is none.
