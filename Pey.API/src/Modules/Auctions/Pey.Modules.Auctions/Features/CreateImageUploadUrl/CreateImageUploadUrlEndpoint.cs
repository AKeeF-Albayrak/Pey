using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.CreateImageUploadUrl;

internal sealed class CreateImageUploadUrlEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/auctions/{id:guid}/images/upload-url", async (
                Guid id,
                CreateImageUploadUrlRequest request,
                IUserContext userContext,
                ISender sender,
                CancellationToken cancellationToken) =>
            {
                var command = new CreateImageUploadUrlCommand(id, userContext.UserId, request.ContentType, request.Size);

                var result = await sender.Send(command, cancellationToken);

                return result.IsSuccess ? Results.Ok(result.Value) : result.ToProblem();
            })
            .RequireAuthorization(Policies.CanSell)
            .WithTags("Auctions");
    }
}
