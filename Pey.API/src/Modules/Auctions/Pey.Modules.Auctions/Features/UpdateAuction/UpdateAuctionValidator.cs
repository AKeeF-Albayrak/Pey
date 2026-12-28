using Pey.Modules.Auctions.Features.Common;

namespace Pey.Modules.Auctions.Features.UpdateAuction;

internal sealed class UpdateAuctionValidator(TimeProvider timeProvider)
    : AuctionDetailsValidator<UpdateAuctionCommand>(timeProvider);
