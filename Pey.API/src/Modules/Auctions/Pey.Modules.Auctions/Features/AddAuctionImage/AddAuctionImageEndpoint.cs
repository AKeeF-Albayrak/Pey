using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.AddAuctionImage;

internal sealed class AddAuctionImageEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/auctions/{id:guid}/images", async (
                Guid id,
                AddAuctionImageRequest request,
                IUserContext userContext,
                ISender sender,
                CancellationToken cancellationToken) =>
            {
                var command = new AddAuctionImageCommand(id, userContext.UserId, request.ObjectKey);

                var result = await sender.Send(command, cancellationToken);

                return result.IsSuccess ? Results.Ok(new { Id = result.Value }) : result.ToProblem();
            })
            .RequireAuthorization(Policies.CanSell)
            .WithTags("Auctions");
    }
}
