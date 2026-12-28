using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.CancelAuction;

internal sealed class CancelAuctionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/auctions/{id:guid}/cancel", async (
                Guid id,
                IUserContext userContext,
                ISender sender,
                CancellationToken cancellationToken) =>
            {
                var result = await sender.Send(new CancelAuctionCommand(id, userContext.UserId), cancellationToken);

                return result.IsSuccess ? Results.NoContent() : result.ToProblem();
            })
            .RequireAuthorization(Policies.CanSell)
            .WithTags("Auctions");
    }
}
