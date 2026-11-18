using Microsoft.Extensions.Hosting;
using Pey.Shared;

namespace Pey.Modules.Identity;

public static class IdentityModule
{
    public static IHostApplicationBuilder AddIdentityModule(this IHostApplicationBuilder builder)
    {
        builder.Services.AddModule(typeof(IdentityModule).Assembly);

        return builder;
    }
}
