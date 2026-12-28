using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.UnwatchAuction;

internal sealed record UnwatchAuctionCommand(Guid AuctionId, Guid UserId) : ICommand;
