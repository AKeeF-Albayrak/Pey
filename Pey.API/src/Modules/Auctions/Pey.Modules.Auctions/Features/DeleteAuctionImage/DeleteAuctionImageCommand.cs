using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.DeleteAuctionImage;

internal sealed record DeleteAuctionImageCommand(Guid AuctionId, Guid SellerId, Guid ImageId) : ICommand;
