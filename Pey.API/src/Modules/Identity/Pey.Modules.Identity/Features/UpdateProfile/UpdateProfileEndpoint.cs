using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.UpdateProfile;

internal sealed class UpdateProfileEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        // PUT: the client sends the full editable profile, not a partial patch.
        app.MapPut("/me", async (
                UpdateProfileRequest request,
                IUserContext userContext,
                ISender sender,
                CancellationToken cancellationToken) =>
            {
                // Built from the body plus the token's user id, so a client can't
                // put someone else's id in the body and edit their profile.
                var command = new UpdateProfileCommand(userContext.UserId, request.FullName);

                var result = await sender.Send(command, cancellationToken);

                return result.IsSuccess
                    ? Results.NoContent()
                    : result.ToProblem();
            })
            .RequireAuthorization()
            .WithTags("Auth");
    }
}
