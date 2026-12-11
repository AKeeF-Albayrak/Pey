using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.CreateAuction;

internal sealed class CreateAuctionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/auctions", async (
                CreateAuctionRequest request,
                IUserContext userContext,
                ISender sender,
                CancellationToken cancellationToken) =>
            {
                // The body is bound to the request type, which has no SellerId. The seller always
                // comes from the verified token, so nobody can create an auction in someone else's name.
                var command = new CreateAuctionCommand(
                    request.CategoryId,
                    request.Title,
                    request.Description,
                    request.StartingPrice,
                    request.MinIncrement,
                    request.BuyNowPrice,
                    request.StartsAt,
                    request.EndsAt,
                    userContext.UserId);

                var result = await sender.Send(command, cancellationToken);

                // 201 Created: the Location header points to the new auction (GET arrives in D-3).
                return result.IsSuccess
                    ? Results.Created($"/api/auctions/{result.Value}", new { Id = result.Value })
                    : result.ToProblem();
            })
            // Only Seller (confirmed email + became seller). A Buyer gets 403, no token gets 401.
            .RequireAuthorization(Policies.CanSell)
            .WithTags("Auctions");
    }
}
