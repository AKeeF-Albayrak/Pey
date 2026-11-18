namespace Pey.Modules.Auctions.Domain;

internal sealed class Auction
{
    private readonly List<AuctionImage> _images = [];

    // Required by EF Core: the public constructor takes "now", which is not a mapped property.
    private Auction()
    {
    }

    public Auction(
        Guid sellerId,
        Guid categoryId,
        string title,
        string description,
        decimal startingPrice,
        decimal minIncrement,
        decimal? buyNowPrice,
        DateTimeOffset startsAt,
        DateTimeOffset endsAt,
        DateTimeOffset now)
    {
        Id = Guid.CreateVersion7();
        SellerId = sellerId;
        CategoryId = categoryId;
        Title = title;
        Description = description;
        StartingPrice = startingPrice;
        MinIncrement = minIncrement;
        BuyNowPrice = buyNowPrice;
        CurrentPrice = startingPrice;
        Status = AuctionStatus.Draft;
        StartsAt = startsAt;
        EndsAt = endsAt;
        CreatedAt = now;
        UpdatedAt = now;
    }

    public Guid Id { get; private set; }

    // Belongs to the Identity module; referenced by id only, never by a foreign key.
    public Guid SellerId { get; private set; }

    public Guid CategoryId { get; private set; }
    public string Title { get; private set; } = null!;
    public string Description { get; private set; } = null!;
    public decimal StartingPrice { get; private set; }
    public decimal MinIncrement { get; private set; }
    public decimal? BuyNowPrice { get; private set; }
    public decimal CurrentPrice { get; private set; }
    public Guid? CurrentWinnerId { get; private set; }
    public int BidCount { get; private set; }
    public AuctionStatus Status { get; private set; }
    public DateTimeOffset StartsAt { get; private set; }
    public DateTimeOffset EndsAt { get; private set; }

    // Hangfire job id, kept so the close job can be rescheduled (anti-sniping).
    public string? CloseJobId { get; private set; }

    // Mapped to PostgreSQL's xmin system column for optimistic concurrency.
    public uint RowVersion { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; }

    public IReadOnlyCollection<AuctionImage> Images => _images;
}
