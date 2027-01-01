using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Domain;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Modules.Auctions.Infrastructure.Storage;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Features.CreateImageUploadUrl;

// Step 1 of 2. The file itself never passes through this API: a few sellers uploading photos on slow
// connections would otherwise keep it busy. Nothing is saved yet; that is step 2 (AddAuctionImage).
internal sealed class CreateImageUploadUrlHandler(AuctionsDbContext dbContext, ImageStorage imageStorage)
    : ICommandHandler<CreateImageUploadUrlCommand, CreateImageUploadUrlResponse>
{
    public async Task<Result<CreateImageUploadUrlResponse>> Handle(
        CreateImageUploadUrlCommand command,
        CancellationToken cancellationToken)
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

        var canAdd = auction.CanAddImage();

        if (canAdd.IsFailure)
        {
            return canAdd.Error;
        }

        var objectKey = ImageStorage.CreateObjectKey(auction.Id);
        var uploadUrl = await imageStorage.CreateUploadUrlAsync(objectKey, command.ContentType, command.Size);

        return new CreateImageUploadUrlResponse(uploadUrl, objectKey);
    }
}
