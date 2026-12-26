using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Modules.Auctions.Domain;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.GetAuctions;

internal sealed class GetAuctionsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        // A GET has no body. Simple types (int, Guid, enum) that are not in the route are read from
        // the query string by name: ?page=2&categoryId=...&status=Active.
        // The default value is used when the parameter is missing; C# requires parameters with
        // defaults to come last, which is why the services are listed first.
        app.MapGet("/auctions", async (
                ISender sender,
                CancellationToken cancellationToken,
                int page = 1,
                int pageSize = 20,
                Guid? categoryId = null,
                AuctionStatus? status = null) =>
            {
                var query = new GetAuctionsQuery(page, pageSize, categoryId, status);

                var result = await sender.Send(query, cancellationToken);

                return result.IsSuccess ? Results.Ok(result.Value) : result.ToProblem();
            })
            // No RequireAuthorization: visitors browse auctions without an account.
            .WithTags("Auctions");
    }
}
