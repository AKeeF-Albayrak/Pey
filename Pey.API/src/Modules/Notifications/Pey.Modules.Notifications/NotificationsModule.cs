using Microsoft.Extensions.Hosting;
using Pey.Shared;

namespace Pey.Modules.Notifications;

public static class NotificationsModule
{
    public static IHostApplicationBuilder AddNotificationsModule(this IHostApplicationBuilder builder)
    {
        builder.Services.AddModule(typeof(NotificationsModule).Assembly);

        return builder;
    }
}
