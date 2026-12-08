using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.GetCategories;

internal sealed class GetCategoriesHandler(AuctionsDbContext dbContext)
    : IQueryHandler<GetCategoriesQuery, IReadOnlyList<CategoryResponse>>
{
    public async Task<Result<IReadOnlyList<CategoryResponse>>> Handle(
        GetCategoriesQuery query,
        CancellationToken cancellationToken)
    {
        // Select projects straight into the response, so EF reads only these columns and
        // doesn't track the entities (nothing will be saved).
        var categories = await dbContext.Categories
            .OrderBy(c => c.Name)
            .Select(c => new CategoryResponse(c.Id, c.Name, c.Slug))
            .ToListAsync(cancellationToken);

        // An empty list is a valid answer, not an error.
        return categories;
    }
}
