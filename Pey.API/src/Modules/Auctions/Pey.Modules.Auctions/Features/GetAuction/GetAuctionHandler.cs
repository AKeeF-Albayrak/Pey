using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Modules.Auctions.Infrastructure.Storage;
using Pey.Shared.Messaging;
using Pey.Shared.Results;
using System;
using System.Collections.Generic;
using System.Text;

namespace Pey.Modules.Auctions.Features.GetAuction;

internal sealed class GetAuctionHandler(AuctionsDbContext dbContext, ImageStorage imageStorage) : IQueryHandler<GetAuctionQuery, GetAuctionQueryResponse>
{
    public async Task<Result<GetAuctionQueryResponse>> Handle(GetAuctionQuery request, CancellationToken cancellationToken)
    {
        var imageBaseUrl = imageStorage.PublicBaseUrl;

        var auction = await (
        from a in dbContext.Auctions
        join c in dbContext.Categories on a.CategoryId equals c.Id
        where a.Id == request.AuctionId
              && (a.Status != AuctionStatus.Draft || a.SellerId == request.RequesterId)
        select new GetAuctionQueryResponse(
            a.Id, a.Title, a.Description, a.CategoryId, c.Name, a.SellerId,
            a.StartingPrice, a.MinIncrement, a.BuyNowPrice, a.CurrentPrice, a.BidCount,
            a.Status, a.StartsAt, a.EndsAt, a.CreatedAt,
            // Becomes an EXISTS inside the same SQL query, so there is no extra trip to the database.
            // A visitor's RequesterId is null, which matches no row: false.
            dbContext.Watchlist.Any(w => w.AuctionId == a.Id && w.UserId == request.RequesterId),
            a.Images
                .OrderBy(i => i.SortOrder)
                .Select(i => new AuctionImageResponse(i.Id, imageBaseUrl + i.ObjectKey))
                .ToList()))
        .FirstOrDefaultAsync(cancellationToken);

        // A hidden draft and a missing id look the same (404), so nobody can probe for drafts.
        if (auction is null)
        {
            return AuctionErrors.AuctionNotFound;
        }

        // The query already built the response; no need to copy it into a new one.
        return auction;
    }
}