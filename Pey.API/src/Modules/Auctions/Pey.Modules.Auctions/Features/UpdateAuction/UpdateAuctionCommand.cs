using Pey.Modules.Auctions.Features.Common;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.UpdateAuction;

// The body has no AuctionId and no SellerId: they come from the address and the token.
internal sealed record UpdateAuctionRequest(
    Guid CategoryId,
    string Title,
    string Description,
    decimal StartingPrice,
    decimal MinIncrement,
    decimal? BuyNowPrice,
    DateTimeOffset StartsAt,
    DateTimeOffset EndsAt);

internal sealed record UpdateAuctionCommand(
    Guid AuctionId,
    Guid SellerId,
    Guid CategoryId,
    string Title,
    string Description,
    decimal StartingPrice,
    decimal MinIncrement,
    decimal? BuyNowPrice,
    DateTimeOffset StartsAt,
    DateTimeOffset EndsAt) : ICommand, IAuctionDetails;
