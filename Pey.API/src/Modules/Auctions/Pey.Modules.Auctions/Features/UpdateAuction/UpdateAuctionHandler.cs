using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.UpdateAuction;

internal sealed class UpdateAuctionHandler(AuctionsDbContext dbContext, TimeProvider timeProvider)
    : ICommandHandler<UpdateAuctionCommand>
{
    public async Task<Result> Handle(UpdateAuctionCommand command, CancellationToken cancellationToken)
    {
        // The auction first, the category second: someone who doesn't own this auction should get
        // a 404 and nothing else.
        var auction = await dbContext.Auctions.FirstOrDefaultAsync(
            a => a.Id == command.AuctionId && a.SellerId == command.SellerId,
            cancellationToken);

        if (auction is null)
        {
            return AuctionErrors.AuctionNotFound;
        }

        var categoryExists = await dbContext.Categories
            .AnyAsync(c => c.Id == command.CategoryId, cancellationToken);

        if (!categoryExists)
        {
            return new ValidationError([AuctionErrors.CategoryNotFound]);
        }

        var result = auction.Update(
            categoryId: command.CategoryId,
            title: command.Title.Trim(),
            description: command.Description.Trim(),
            startingPrice: command.StartingPrice,
            minIncrement: command.MinIncrement,
            buyNowPrice: command.BuyNowPrice,
            startsAt: command.StartsAt,
            endsAt: command.EndsAt,
            now: timeProvider.GetUtcNow());

        if (result.IsFailure)
        {
            return result;
        }

        // Same protection as in PublishAuctionHandler: if the auction was changed (or started) after
        // we read it, nothing is written.
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            return AuctionErrors.ChangedMeanwhile;
        }

        return Result.Success();
    }
}
