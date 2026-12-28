using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.CancelAuction;

internal sealed record CancelAuctionCommand(Guid AuctionId, Guid SellerId) : ICommand;
