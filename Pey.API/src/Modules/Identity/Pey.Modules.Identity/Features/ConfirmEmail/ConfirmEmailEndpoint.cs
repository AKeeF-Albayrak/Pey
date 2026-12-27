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
        // The link in the email opens the frontend's /confirm-email page, which calls this endpoint.
        // GET is acceptable here: confirming is idempotent, so calling it again does no harm.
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
