using Pey.Modules.Auctions.Domain;
using Pey.Shared.Messaging;
using System;
using System.Collections.Generic;
using System.Text;

namespace Pey.Modules.Auctions.Features.GetAuction;

internal sealed record GetAuctionQuery(Guid AuctionId, Guid? RequesterId) : IQuery<GetAuctionQueryResponse>;


internal sealed record GetAuctionQueryResponse(Guid Id, string Title, string Description, Guid CategoryId, string CategoryName, Guid SellerId, decimal StartingPrice, decimal MinIncrement, decimal? BuyNowPrice, decimal CurrentPrice, int BidCount, AuctionStatus Status, DateTimeOffset StartsAt, DateTimeOffset EndsAt, DateTimeOffset CreatedAt, bool IsWatching);