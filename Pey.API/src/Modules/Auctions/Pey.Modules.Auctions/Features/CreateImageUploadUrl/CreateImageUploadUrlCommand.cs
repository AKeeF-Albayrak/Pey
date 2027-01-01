using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.CreateImageUploadUrl;

// Size in bytes.
internal sealed record CreateImageUploadUrlRequest(string ContentType, long Size);

internal sealed record CreateImageUploadUrlCommand(
    Guid AuctionId,
    Guid SellerId,
    string ContentType,
    long Size) : ICommand<CreateImageUploadUrlResponse>;

// The browser uploads to UploadUrl and then sends ObjectKey to AddAuctionImage.
internal sealed record CreateImageUploadUrlResponse(string UploadUrl, string ObjectKey);
