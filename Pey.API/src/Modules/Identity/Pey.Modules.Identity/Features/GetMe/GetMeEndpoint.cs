using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.GetMe;

internal sealed class GetMeEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/me", async (IUserContext userContext, ISender sender, CancellationToken cancellationToken) =>
            {
                // The user id comes from the verified token, never from the request,
                // so nobody can ask for another user's profile.
                var result = await sender.Send(new GetMeQuery(userContext.UserId), cancellationToken);

                return result.IsSuccess
                    ? Results.Ok(result.Value)
                    : result.ToProblem();
            })
            .RequireAuthorization()
            .WithTags("Auth");
    }
}
