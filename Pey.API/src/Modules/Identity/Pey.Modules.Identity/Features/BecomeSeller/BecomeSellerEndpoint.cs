using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.BecomeSeller;

internal sealed class BecomeSellerEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/me/seller", async (IUserContext userContext, ISender sender, CancellationToken cancellationToken) =>
            {
                var result = await sender.Send(new BecomeSellerCommand(userContext.UserId), cancellationToken);

                // The current access token still lists only the old roles. The client should call
                // /auth/refresh next; the new token will include "Seller".
                return result.IsSuccess
                    ? Results.NoContent()
                    : result.ToProblem();
            })
            .RequireAuthorization()
            .WithTags("Auth");
    }
}
