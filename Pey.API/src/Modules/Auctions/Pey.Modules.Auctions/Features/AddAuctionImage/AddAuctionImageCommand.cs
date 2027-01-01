using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.AddAuctionImage;

internal sealed record AddAuctionImageRequest(string ObjectKey);

internal sealed record AddAuctionImageCommand(Guid AuctionId, Guid SellerId, string ObjectKey) : ICommand<Guid>;
