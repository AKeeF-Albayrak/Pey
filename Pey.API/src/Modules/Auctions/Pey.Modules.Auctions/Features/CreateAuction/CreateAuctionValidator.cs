using Pey.Modules.Auctions.Features.Common;

namespace Pey.Modules.Auctions.Features.CreateAuction;

// Empty on purpose: every rule comes from the base class.
internal sealed class CreateAuctionValidator(TimeProvider timeProvider)
    : AuctionDetailsValidator<CreateAuctionCommand>(timeProvider);
