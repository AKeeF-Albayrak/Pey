namespace Pey.Modules.Auctions.Domain;

internal sealed class AuctionImage
{
    public AuctionImage(Guid auctionId, string objectKey, int sortOrder, DateTimeOffset createdAt)
    {
        Id = Guid.CreateVersion7();
        AuctionId = auctionId;
        ObjectKey = objectKey;
        SortOrder = sortOrder;
        CreatedAt = createdAt;
    }

    public Guid Id { get; private set; }
    public Guid AuctionId { get; private set; }

    // The object's key in MinIO; the URL is built from it when needed.
    public string ObjectKey { get; private set; }

    public int SortOrder { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
}
