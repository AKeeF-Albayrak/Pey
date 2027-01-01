using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Modules.Auctions.Infrastructure.Storage;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.GetAuctions;

internal sealed class GetAuctionsHandler(AuctionsDbContext dbContext, ImageStorage imageStorage)
    : IQueryHandler<GetAuctionsQuery, PagedResponse<AuctionListItem>>
{
    public async Task<Result<PagedResponse<AuctionListItem>>> Handle(
        GetAuctionsQuery request,
        CancellationToken cancellationToken)
    {
        // An IQueryable is a description of a query, not its result. Each Where below only adds to
        // that description; nothing reaches the database until CountAsync or ToListAsync.
        // The type is written out because "var" would make it a DbSet, and the assignments
        // below (Where returns an IQueryable) would not compile.
        IQueryable<Auction> auctions = dbContext.Auctions;

        // Step 1: status. Without a filter, show what a visitor can bid on now or soon.
        // Drafts can't get through either branch: the validator already rejected ?status=Draft.
        auctions = request.Status is null
            ? auctions.Where(a => a.Status == AuctionStatus.Scheduled || a.Status == AuctionStatus.Active)
            : auctions.Where(a => a.Status == request.Status);

        // Step 2: category, only if the caller asked for one. Multiple Where calls combine with AND.
        // An unknown category id is not an error here; it simply matches nothing (an empty list).
        if (request.CategoryId is not null)
        {
            auctions = auctions.Where(a => a.CategoryId == request.CategoryId);
        }

        // Step 3: first trip to the database (SELECT COUNT(*)). It runs after the filters but before
        // paging, because the total must cover every matching row, not just this page.
        var totalCount = await auctions.CountAsync(cancellationToken);

        // A local variable, because EF Core can put a string into the SQL but not our ImageStorage.
        var imageBaseUrl = imageStorage.PublicBaseUrl;

        // Step 4: second trip, for the rows of this page only. The select picks just the columns the
        // list needs, so Description is never read from the database.
        var items = await (
            from a in auctions
            join c in dbContext.Categories on a.CategoryId equals c.Id
            // Ending soonest first. Id breaks ties: if two auctions end at the same moment, the
            // database may return them in a different order each time, and one could show up on two
            // pages while the other shows up on none.
            orderby a.EndsAt, a.Id
            select new AuctionListItem(
                a.Id, a.Title, c.Name, a.CurrentPrice, a.BuyNowPrice, a.BidCount,
                a.Status, a.StartsAt, a.EndsAt,
                a.Images.OrderBy(i => i.SortOrder).Select(i => imageBaseUrl + i.ObjectKey).FirstOrDefault()))
            // Page 1 skips 0 rows, page 2 skips one page, and so on. These become OFFSET and LIMIT.
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(cancellationToken);

        // A page past the end is not an error: Items is empty and TotalCount is still correct.
        return new PagedResponse<AuctionListItem>(items, request.Page, request.PageSize, totalCount);
    }
}
