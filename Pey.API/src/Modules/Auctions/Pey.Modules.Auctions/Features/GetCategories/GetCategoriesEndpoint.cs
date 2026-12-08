using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.GetCategories;

internal sealed class GetCategoriesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        // No RequireAuthorization: visitors browse auctions by category before they sign up.
        app.MapGet("/categories", async (ISender sender, CancellationToken cancellationToken) =>
            {
                var result = await sender.Send(new GetCategoriesQuery(), cancellationToken);

                return result.IsSuccess
                    ? Results.Ok(result.Value)
                    : result.ToProblem();
            })
            .WithTags("Categories");
    }
}
