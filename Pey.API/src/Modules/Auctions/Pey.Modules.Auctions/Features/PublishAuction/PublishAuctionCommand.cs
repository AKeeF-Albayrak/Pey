using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.PublishAuction;

// No validator: there is no text or number from the user to check. The rules depend on the auction's
// state, and those are in Auction.Publish.
internal sealed record PublishAuctionCommand(Guid AuctionId, Guid SellerId) : ICommand;
