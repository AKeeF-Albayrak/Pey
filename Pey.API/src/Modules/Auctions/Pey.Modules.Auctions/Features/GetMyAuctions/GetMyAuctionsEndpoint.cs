using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Modules.Auctions.Domain;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.GetMyAuctions;

internal sealed class GetMyAuctionsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/me/auctions", async (
                IUserContext userContext,
                ISender sender,
                CancellationToken cancellationToken,
                int page = 1,
                int pageSize = 20,
                AuctionStatus? status = null) =>
            {
                // The seller comes from the token and is deliberately not a parameter. With
                // ?sellerId=... anyone could read another seller's drafts by changing the address.
                var query = new GetMyAuctionsQuery(userContext.UserId, page, pageSize, status);

                var result = await sender.Send(query, cancellationToken);

                return result.IsSuccess ? Results.Ok(result.Value) : result.ToProblem();
            })
            // Logged in is enough; no CanSell policy. A buyer has no auctions and gets an empty list.
            .RequireAuthorization()
            .WithTags("Auctions");
    }
}
