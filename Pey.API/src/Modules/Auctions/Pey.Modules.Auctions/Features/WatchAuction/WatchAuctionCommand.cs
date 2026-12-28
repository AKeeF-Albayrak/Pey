using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.WatchAuction;

internal sealed record WatchAuctionCommand(Guid AuctionId, Guid UserId) : ICommand;
