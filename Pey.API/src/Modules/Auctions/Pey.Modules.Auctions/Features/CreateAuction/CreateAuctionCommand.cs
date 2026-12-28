using Pey.Modules.Auctions.Features.Common;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.CreateAuction;

internal sealed record CreateAuctionRequest(Guid CategoryId, string Title, string Description, decimal StartingPrice, decimal MinIncrement, decimal? BuyNowPrice, DateTimeOffset StartsAt, DateTimeOffset EndsAt);

internal sealed record CreateAuctionCommand(Guid CategoryId, string Title, string Description, decimal StartingPrice, decimal MinIncrement, decimal? BuyNowPrice, DateTimeOffset StartsAt, DateTimeOffset EndsAt, Guid SellerId) : ICommand<Guid>, IAuctionDetails;