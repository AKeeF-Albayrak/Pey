using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.PublishAuction;

internal sealed class PublishAuctionHandler(AuctionsDbContext dbContext, TimeProvider timeProvider)
    : ICommandHandler<PublishAuctionCommand>
{
    public async Task<Result> Handle(PublishAuctionCommand command, CancellationToken cancellationToken)
    {
        // Loads the whole entity, unlike the list queries that select a few columns: EF Core can only
        // save changes to an entity it loaded itself.
        // Someone else's auction gives the same 404 as a missing one, so ids can't be probed.
        var auction = await dbContext.Auctions.FirstOrDefaultAsync(
            a => a.Id == command.AuctionId && a.SellerId == command.SellerId,
            cancellationToken);

        if (auction is null)
        {
            return AuctionErrors.AuctionNotFound;
        }

        var result = auction.Publish(timeProvider.GetUtcNow());

        if (result.IsFailure)
        {
            return result;
        }

        // SaveChanges writes only the changed columns, and only if the row is still the one we read:
        // UPDATE ... WHERE "Id" = ... AND xmin = ... (RowVersion). If another request changed it in
        // between, no row matches and EF throws this instead of overwriting the other change.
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
