using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Domain;

internal sealed class Auction
{
    private const int MaxImages = 8; // FR-11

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

    // Every setter is private, so these methods are the only way to change an auction. The rules live
    // here and not in a handler: whoever publishes an auction later (an admin page, a job), can't
    // forget one of them.
    // A Result and not an exception: a seller clicking too late is expected, not a bug.
    public Result Update(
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
        // Only before the start. Bids are possible only while Active, so this also covers FR-13
        // (no editing once there is a bid), and nobody sees the price change while they are bidding.
        if (Status is not (AuctionStatus.Draft or AuctionStatus.Scheduled))
        {
            return AuctionErrors.NotEditable;
        }

        CategoryId = categoryId;
        Title = title;
        Description = description;
        StartingPrice = startingPrice;
        MinIncrement = minIncrement;
        BuyNowPrice = buyNowPrice;
        CurrentPrice = startingPrice; // No bids yet, so the two are always equal here.
        StartsAt = startsAt;
        EndsAt = endsAt;
        UpdatedAt = now;

        return Result.Success();
    }

    // Also asked before an upload starts, so nobody waits for an upload that will be refused anyway.
    // Images must be loaded (Include), otherwise the list is empty and every photo seems to fit.
    public Result CanAddImage()
    {
        if (Status is not (AuctionStatus.Draft or AuctionStatus.Scheduled))
        {
            return AuctionErrors.NotEditable;
        }

        return _images.Count >= MaxImages ? AuctionErrors.TooManyImages : Result.Success();
    }

    public Result<AuctionImage> AddImage(string objectKey, DateTimeOffset now)
    {
        // The same photo again, e.g. because the first answer got lost: nothing to add.
        if (_images.Find(i => i.ObjectKey == objectKey) is { } existing)
        {
            return existing;
        }

        var canAdd = CanAddImage();

        if (canAdd.IsFailure)
        {
            return canAdd.Error;
        }

        // Highest number + 1 and not the count: after deleting a photo the count may be taken.
        var sortOrder = _images.Count == 0 ? 0 : _images.Max(i => i.SortOrder) + 1;
        var image = new AuctionImage(Id, objectKey, sortOrder, now);

        _images.Add(image);

        // More than bookkeeping: it changes the auction's own row, so RowVersion is checked. Without
        // it, two photos added at the same moment could both see 7 and end up as 9.
        UpdatedAt = now;

        return image;
    }

    public Result<AuctionImage> RemoveImage(Guid imageId, DateTimeOffset now)
    {
        if (Status is not (AuctionStatus.Draft or AuctionStatus.Scheduled))
        {
            return AuctionErrors.NotEditable;
        }

        if (_images.Find(i => i.Id == imageId) is not { } image)
        {
            return AuctionErrors.ImageNotFound;
        }

        _images.Remove(image);
        UpdatedAt = now;

        return image;
    }

    public Result Publish(DateTimeOffset now)
    {
        if (Status != AuctionStatus.Draft)
        {
            return AuctionErrors.NotDraft;
        }

        // It was in the future when the draft was created, but a draft can wait for days.
        if (StartsAt <= now)
        {
            return AuctionErrors.StartTimePassed;
        }

        Status = AuctionStatus.Scheduled;
        UpdatedAt = now;

        return Result.Success();
    }

    public Result Cancel(DateTimeOffset now)
    {
        // Not for drafts: every status except Draft is visible to visitors, so "cancelling" a draft
        // would show it to everyone. Finished auctions can't be cancelled either.
        if (Status is not (AuctionStatus.Scheduled or AuctionStatus.Active))
        {
            return AuctionErrors.NotCancellable;
        }

        // Once someone has bid, the seller can't back out; only an admin will be able to (FR-13).
        if (BidCount > 0)
        {
            return AuctionErrors.HasBids;
        }

        Status = AuctionStatus.Cancelled;
        UpdatedAt = now;

        return Result.Success();
    }
}
