using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Pey.Shared.Authentication;
using Pey.Shared.Endpoints;
using Pey.Shared.Messaging;
using System;
using System.Collections.Generic;
using System.Text;

namespace Pey.Modules.Auctions.Features.GetAuction;

internal sealed class GetAuctionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/auctions/{id:guid}", async (Guid id, IUserContext userContext, ISender sender, CancellationToken cancellationToken) =>
            {
                var query = new GetAuctionQuery(id, userContext.UserIdOrNull);

                var result = await sender.Send(query, cancellationToken);

                // ToProblem maps the error type to its status code (AuctionNotFound -> 404);
                // Results.Problem() with no arguments would always answer 500.
                return result.IsSuccess ? Results.Ok(result.Value) : result.ToProblem();
            }).WithTags("Auctions");
    }
}