using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.UpdateAuction;

internal sealed class UpdateAuctionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        // PUT replaces everything the seller can fill in, so the body must have all of it, not only
        // what changed. That fits a form, which has every field anyway. Sending the same PUT twice
        // gives the same auction.
        app.MapPut("/auctions/{id:guid}", async (
                Guid id,
                UpdateAuctionRequest request,
                IUserContext userContext,
                ISender sender,
                CancellationToken cancellationToken) =>
            {
                var command = new UpdateAuctionCommand(
                    id,
                    userContext.UserId,
                    request.CategoryId,
                    request.Title,
                    request.Description,
                    request.StartingPrice,
                    request.MinIncrement,
                    request.BuyNowPrice,
                    request.StartsAt,
                    request.EndsAt);

                var result = await sender.Send(command, cancellationToken);

                return result.IsSuccess ? Results.NoContent() : result.ToProblem();
            })
            .RequireAuthorization(Policies.CanSell)
            .WithTags("Auctions");
    }
}
