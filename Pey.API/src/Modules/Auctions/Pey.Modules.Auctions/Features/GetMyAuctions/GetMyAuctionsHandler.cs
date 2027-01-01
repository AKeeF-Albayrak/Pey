using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Features.GetAuctions;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Modules.Auctions.Infrastructure.Storage;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.GetMyAuctions;

internal sealed class GetMyAuctionsHandler(AuctionsDbContext dbContext, ImageStorage imageStorage)
    : IQueryHandler<GetMyAuctionsQuery, PagedResponse<AuctionListItem>>
{
    public async Task<Result<PagedResponse<AuctionListItem>>> Handle(
        GetMyAuctionsQuery request,
        CancellationToken cancellationToken)
    {
        // The security of this feature is this one line: every query below builds on it, so nothing
        // that belongs to another seller can be counted or returned. SellerId has an index.
        var auctions = dbContext.Auctions.Where(a => a.SellerId == request.SellerId);

        if (request.Status is not null)
        {
            auctions = auctions.Where(a => a.Status == request.Status);
        }

        var totalCount = await auctions.CountAsync(cancellationToken);

        // A local variable, because EF Core can put a string into the SQL but not our ImageStorage.
        var imageBaseUrl = imageStorage.PublicBaseUrl;

        var items = await (
            from a in auctions
            join c in dbContext.Categories on a.CategoryId equals c.Id
            // Newest first: sellers look for what they just created. (Visitors get "ending soonest"
            // instead.) Id breaks ties, so no row is repeated or skipped between pages.
            orderby a.CreatedAt descending, a.Id descending
            select new AuctionListItem(
                a.Id, a.Title, c.Name, a.CurrentPrice, a.BuyNowPrice, a.BidCount,
                a.Status, a.StartsAt, a.EndsAt,
                a.Images.OrderBy(i => i.SortOrder).Select(i => imageBaseUrl + i.ObjectKey).FirstOrDefault()))
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResponse<AuctionListItem>(items, request.Page, request.PageSize, totalCount);
    }
}
