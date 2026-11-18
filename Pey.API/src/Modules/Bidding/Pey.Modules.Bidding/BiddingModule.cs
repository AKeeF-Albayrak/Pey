using Microsoft.Extensions.Hosting;
using Pey.Shared;

namespace Pey.Modules.Bidding;

public static class BiddingModule
{
    public static IHostApplicationBuilder AddBiddingModule(this IHostApplicationBuilder builder)
    {
        builder.Services.AddModule(typeof(BiddingModule).Assembly);

        return builder;
    }
}
