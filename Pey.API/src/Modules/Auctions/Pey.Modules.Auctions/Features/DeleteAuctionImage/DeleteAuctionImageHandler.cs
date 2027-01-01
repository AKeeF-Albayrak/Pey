using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Modules.Auctions.Infrastructure.Storage;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.DeleteAuctionImage;

internal sealed class DeleteAuctionImageHandler(
    AuctionsDbContext dbContext,
    ImageStorage imageStorage,
    TimeProvider timeProvider,
    ILogger<DeleteAuctionImageHandler> logger) : ICommandHandler<DeleteAuctionImageCommand>
{
    public async Task<Result> Handle(DeleteAuctionImageCommand command, CancellationToken cancellationToken)
    {
        var auction = await dbContext.Auctions
            .Include(a => a.Images)
            .FirstOrDefaultAsync(
                a => a.Id == command.AuctionId && a.SellerId == command.SellerId,
                cancellationToken);

        if (auction is null)
        {
            return AuctionErrors.AuctionNotFound;
        }

        var image = auction.RemoveImage(command.ImageId, timeProvider.GetUtcNow());

        if (image.IsFailure)
        {
            return image.Error;
        }

        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException)
        {
            return AuctionErrors.ChangedMeanwhile;
        }

        // The database and MinIO can't share a transaction, so one of them goes first. If this second
        // step fails, a file is left that nobody sees. The other way around, the auction would show
        // a broken image.
        // CancellationToken.None: the row is gone, so finish the job even if the user closes the page.
        try
        {
            await imageStorage.DeleteAsync(image.Value.ObjectKey, CancellationToken.None);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not delete image {ObjectKey} from storage", image.Value.ObjectKey);
        }

        return Result.Success();
    }
}
