using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.UnwatchAuction;

internal sealed class UnwatchAuctionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        // Same address as WatchAuction; the HTTP method says which of the two is meant.
        app.MapDelete("/auctions/{id:guid}/watch", async (
                Guid id,
                IUserContext userContext,
                ISender sender,
                CancellationToken cancellationToken) =>
            {
                var result = await sender.Send(new UnwatchAuctionCommand(id, userContext.UserId), cancellationToken);

                return result.IsSuccess ? Results.NoContent() : result.ToProblem();
            })
            .RequireAuthorization()
            .WithTags("Auctions");
    }
}
