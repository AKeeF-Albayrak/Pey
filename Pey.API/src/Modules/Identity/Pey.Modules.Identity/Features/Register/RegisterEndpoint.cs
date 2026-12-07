using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.Register;

internal sealed class RegisterEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/auth/register", async (RegisterCommand command, ISender sender, CancellationToken cancellationToken) =>
            {
                var result = await sender.Send(command, cancellationToken);

                // 202 with the same body for a new and a taken email: "check your inbox".
                return result.IsSuccess
                    ? Results.Accepted(value: new
                    {
                        Message = "Kaydınız alındı. Devam etmek için e-posta adresinize gönderdiğimiz bağlantıya tıklayın."
                    })
                    : result.ToProblem();
            })
            .WithTags("Auth");
    }
}
