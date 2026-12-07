using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.ResendConfirmation;

internal sealed class ResendConfirmationEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        // No login needed: the user may not be able to log in on this device yet.
        // TODO(Phase 2, rate limiting): limit per IP and email, or this can flood an inbox.
        app.MapPost("/auth/resend-confirmation", async (ResendConfirmationCommand command, ISender sender, CancellationToken cancellationToken) =>
            {
                var result = await sender.Send(command, cancellationToken);

                // 202 Accepted: "if this account exists and needs it, a mail is on its way".
                return result.IsSuccess
                    ? Results.Accepted()
                    : result.ToProblem();
            })
            .WithTags("Auth");
    }
}
