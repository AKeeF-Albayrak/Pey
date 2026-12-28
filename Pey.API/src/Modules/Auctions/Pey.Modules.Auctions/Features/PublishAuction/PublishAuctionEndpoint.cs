using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.PublishAuction;

internal sealed class PublishAuctionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        // POST to a verb and not PUT { status: "Scheduled" }: the caller asks for an action and the
        // server decides which status follows. No body is needed, everything is in the address.
        app.MapPost("/auctions/{id:guid}/publish", async (
                Guid id,
                IUserContext userContext,
                ISender sender,
                CancellationToken cancellationToken) =>
            {
                var result = await sender.Send(new PublishAuctionCommand(id, userContext.UserId), cancellationToken);

                return result.IsSuccess ? Results.NoContent() : result.ToProblem();
            })
            .RequireAuthorization(Policies.CanSell)
            .WithTags("Auctions");
    }
}
