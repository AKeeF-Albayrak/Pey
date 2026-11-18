using Microsoft.Extensions.Hosting;
using Pey.Shared;

namespace Pey.Modules.Payments;

public static class PaymentsModule
{
    public static IHostApplicationBuilder AddPaymentsModule(this IHostApplicationBuilder builder)
    {
        builder.Services.AddModule(typeof(PaymentsModule).Assembly);

        return builder;
    }
}
