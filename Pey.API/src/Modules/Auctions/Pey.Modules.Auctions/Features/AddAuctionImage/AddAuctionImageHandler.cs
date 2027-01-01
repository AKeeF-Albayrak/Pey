using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Modules.Auctions.Infrastructure.Storage;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.AddAuctionImage;

// Step 2 of 2: the browser says "the file is uploaded", and only now it becomes part of the auction.
// If someone uploads and never gets here, the file stays in MinIO without belonging to anything.
// A cleanup job can remove those once there are background jobs (phase 3).
internal sealed class AddAuctionImageHandler(
    AuctionsDbContext dbContext,
    ImageStorage imageStorage,
    TimeProvider timeProvider) : ICommandHandler<AddAuctionImageCommand, Guid>
{
    public async Task<Result<Guid>> Handle(AddAuctionImageCommand command, CancellationToken cancellationToken)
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

        // Don't take the browser's word for it. The key must be one made for this auction, or a seller
        // could add (and then delete) the photos of someone else; and the file must really be there.
        if (command.ObjectKey is null
            || !command.ObjectKey.StartsWith(ImageStorage.GetKeyPrefix(auction.Id), StringComparison.Ordinal)
            || !await imageStorage.ExistsAsync(command.ObjectKey, cancellationToken))
        {
            return AuctionErrors.ImageNotUploaded;
        }

        var image = auction.AddImage(command.ObjectKey, timeProvider.GetUtcNow());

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

        return image.Value.Id;
    }
}
