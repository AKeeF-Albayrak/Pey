using Microsoft.AspNetCore.Routing;

namespace Pey.Shared.Endpoints;

// Implemented by each feature's endpoint class; discovered at startup and mapped under /api.
public interface IEndpoint
{
    void MapEndpoint(IEndpointRouteBuilder app);
}
