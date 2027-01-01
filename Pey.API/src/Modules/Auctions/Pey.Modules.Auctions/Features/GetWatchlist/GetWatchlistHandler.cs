using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Features.GetAuctions;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Modules.Auctions.Infrastructure.Storage;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.GetWatchlist;

internal sealed class GetWatchlistHandler(AuctionsDbContext dbContext, ImageStorage imageStorage)
    : IQueryHandler<GetWatchlistQuery, PagedResponse<AuctionListItem>>
{
    public async Task<Result<PagedResponse<AuctionListItem>>> Handle(
        GetWatchlistQuery request,
        CancellationToken cancellationToken)
    {
        // Starts from the watchlist, not from the auctions: a user watches a handful of them, and the
        // primary key starts with UserId, so PostgreSQL finds those rows directly.
        var watched = dbContext.Watchlist.Where(w => w.UserId == request.UserId);

        var totalCount = await watched.CountAsync(cancellationToken);

        // A local variable, because EF Core can put a string into the SQL but not our ImageStorage.
        var imageBaseUrl = imageStorage.PublicBaseUrl;

        var items = await (
            from w in watched
            join a in dbContext.Auctions on w.AuctionId equals a.Id
            join c in dbContext.Categories on a.CategoryId equals c.Id
            // Last added first. No status filter: a finished or cancelled auction stays in the list,
            // so the user sees how it ended instead of wondering where it went.
            orderby w.CreatedAt descending, a.Id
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
