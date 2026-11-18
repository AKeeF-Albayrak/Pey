using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Shared;

namespace Pey.Modules.Auctions;

public static class AuctionsModule
{
    public static IHostApplicationBuilder AddAuctionsModule(this IHostApplicationBuilder builder)
    {
        // "pey" matches postgres.AddDatabase("pey") in the AppHost; the connection string comes from there.
        builder.AddNpgsqlDbContext<AuctionsDbContext>("pey", configureDbContextOptions: options =>
            options.UseNpgsql(npgsql =>
                // Keep each module's migration history in its own schema; otherwise they all collide in public.
                npgsql.MigrationsHistoryTable(HistoryRepository.DefaultTableName, AuctionsDbContext.Schema)));

        builder.Services.AddModule(typeof(AuctionsModule).Assembly);

        return builder;
    }

    // Applies pending migrations; MigrateAsync skips the ones already recorded in the history table.
    public static async Task ApplyAuctionsMigrationsAsync(this WebApplication app)
    {
        // DbContext is scoped and there is no HTTP request at startup, so we create the scope ourselves.
        using var scope = app.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<AuctionsDbContext>();

        await dbContext.Database.MigrateAsync();
    }
}
