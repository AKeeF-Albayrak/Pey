namespace Pey.Modules.Auctions.Features.Common;

// What a seller fills in, both when creating and when editing. The two commands implement this, so
// AuctionDetailsValidator can check them with one set of rules.
internal interface IAuctionDetails
{
    Guid CategoryId { get; }
    string Title { get; }
    string Description { get; }
    decimal StartingPrice { get; }
    decimal MinIncrement { get; }
    decimal? BuyNowPrice { get; }
    DateTimeOffset StartsAt { get; }
    DateTimeOffset EndsAt { get; }
}
