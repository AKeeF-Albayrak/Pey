using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.ConfirmEmail;

internal sealed class ConfirmEmailEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        // GET because it is opened by clicking a link in the email. That's acceptable here:
        // confirming is idempotent, so opening the link again does no harm.
        // When the frontend exists, the link will go to a page that calls this endpoint.
        app.MapGet("/auth/confirm-email", async (Guid userId, string token, ISender sender, CancellationToken cancellationToken) =>
            {
                var result = await sender.Send(new ConfirmEmailCommand(userId, token), cancellationToken);

                return result.IsSuccess
                    ? Results.Ok(new { Message = "E-posta adresiniz doğrulandı." })
                    : result.ToProblem();
            })
            .WithTags("Auth");
    }
}
