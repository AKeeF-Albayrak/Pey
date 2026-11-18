namespace Pey.Modules.Auctions.Domain;

// Stored as text so the database stays readable and reordering members can't corrupt data.
internal enum AuctionStatus
{
    Draft,
    Scheduled,
    Active,
    Ended,
    Sold,
    Unsold,
    Cancelled
}
