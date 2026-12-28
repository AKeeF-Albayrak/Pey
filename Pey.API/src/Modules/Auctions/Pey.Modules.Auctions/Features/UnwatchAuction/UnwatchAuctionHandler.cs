using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.UnwatchAuction;

internal sealed class UnwatchAuctionHandler(AuctionsDbContext dbContext) : ICommandHandler<UnwatchAuctionCommand>
{
    public async Task<Result> Handle(UnwatchAuctionCommand command, CancellationToken cancellationToken)
    {
        // ExecuteDelete sends one DELETE ... WHERE right away, without loading the row first and
        // without SaveChanges. Fine here because there are no rules to check on the row.
        // Zero deleted rows is a success too: the user isn't watching, which is what they wanted.
        await dbContext.Watchlist
            .Where(w => w.UserId == command.UserId && w.AuctionId == command.AuctionId)
            .ExecuteDeleteAsync(cancellationToken);

        return Result.Success();
    }
}
