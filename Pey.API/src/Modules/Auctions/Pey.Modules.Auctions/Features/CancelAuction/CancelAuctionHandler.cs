using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.CancelAuction;

internal sealed class CancelAuctionHandler(AuctionsDbContext dbContext, TimeProvider timeProvider)
    : ICommandHandler<CancelAuctionCommand>
{
    public async Task<Result> Handle(CancelAuctionCommand command, CancellationToken cancellationToken)
    {
        var auction = await dbContext.Auctions.FirstOrDefaultAsync(
            a => a.Id == command.AuctionId && a.SellerId == command.SellerId,
            cancellationToken);

        if (auction is null)
        {
            return AuctionErrors.AuctionNotFound;
        }

        var result = auction.Cancel(timeProvider.GetUtcNow());

        if (result.IsFailure)
        {
            return result;
        }

        // Matters most here: if a bid arrives between reading and saving, the bid changes the row and
        // this save fails, so an auction with a bid is never cancelled by accident.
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
