namespace Pey.Modules.Auctions.Domain;

// One row per (user, auction) pair; the pair itself is the primary key.
internal sealed class WatchlistItem
{
    public WatchlistItem(Guid userId, Guid auctionId, DateTimeOffset createdAt)
    {
        UserId = userId;
        AuctionId = auctionId;
        CreatedAt = createdAt;
    }

    public Guid UserId { get; private set; }
    public Guid AuctionId { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
}
