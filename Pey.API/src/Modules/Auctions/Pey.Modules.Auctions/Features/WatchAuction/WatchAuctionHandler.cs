using Microsoft.EntityFrameworkCore;
using Npgsql;
using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.WatchAuction;

internal sealed class WatchAuctionHandler(AuctionsDbContext dbContext, TimeProvider timeProvider)
    : ICommandHandler<WatchAuctionCommand>
{
    public async Task<Result> Handle(WatchAuctionCommand command, CancellationToken cancellationToken)
    {
        // Drafts count as missing, like on the detail page. Otherwise a 204 here would tell
        // a stranger that a hidden draft with this id exists.
        var auctionExists = await dbContext.Auctions
            .AnyAsync(a => a.Id == command.AuctionId && a.Status != AuctionStatus.Draft, cancellationToken);

        if (!auctionExists)
        {
            return AuctionErrors.AuctionNotFound;
        }

        var isWatching = await dbContext.Watchlist
            .AnyAsync(w => w.UserId == command.UserId && w.AuctionId == command.AuctionId, cancellationToken);

        // Asking twice is not an error: the user wants to watch it, and they do.
        if (isWatching)
        {
            return Result.Success();
        }

        dbContext.Watchlist.Add(new WatchlistItem(command.UserId, command.AuctionId, timeProvider.GetUtcNow()));

        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        // Two requests at the same moment can both pass the check above. The primary key
        // (UserId, AuctionId) then stops the second one, and the end result is what it asked for.
        // "when" lets every other database error through as a real error.
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException
                                           {
                                               SqlState: PostgresErrorCodes.UniqueViolation
                                           })
        {
        }

        return Result.Success();
    }
}
