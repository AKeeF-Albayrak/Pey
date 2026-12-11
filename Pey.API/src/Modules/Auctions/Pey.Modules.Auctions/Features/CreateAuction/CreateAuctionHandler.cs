using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.CreateAuction;

internal sealed class CreateAuctionHandler(AuctionsDbContext dbContext, TimeProvider timeProvider)
    : ICommandHandler<CreateAuctionCommand, Guid>
{
    public async Task<Result<Guid>> Handle(CreateAuctionCommand command, CancellationToken cancellationToken)
    {
        // AnyAsync only asks "is there at least one row?" (SELECT EXISTS ...);
        // it doesn't load the category, because we don't need its data.
        var categoryExists = await dbContext.Categories
            .AnyAsync(c => c.Id == command.CategoryId, cancellationToken);

        if (!categoryExists)
        {
            // Wrapped in ValidationError so the response has an "errors": { "CategoryId": [...] }
            // entry like the validator's errors, and the frontend can show it under the field.
            return new ValidationError([AuctionErrors.CategoryNotFound]);
        }

        // Through the constructor, not an object initializer: the setters are private, so the
        // only way to build an Auction is the constructor, which sets Id, Status = Draft,
        // CurrentPrice = StartingPrice and the timestamps correctly every time.
        var auction = new Auction(
            sellerId: command.SellerId,
            categoryId: command.CategoryId,
            title: command.Title.Trim(),
            description: command.Description.Trim(),
            startingPrice: command.StartingPrice,
            minIncrement: command.MinIncrement,
            buyNowPrice: command.BuyNowPrice,
            startsAt: command.StartsAt,
            endsAt: command.EndsAt,
            now: timeProvider.GetUtcNow());

        // Add only marks the entity as "to insert"; SaveChangesAsync sends the INSERT.
        dbContext.Auctions.Add(auction);
        await dbContext.SaveChangesAsync(cancellationToken);

        // Implicit conversion: a Guid becomes a successful Result<Guid>.
        return auction.Id;
    }
}
