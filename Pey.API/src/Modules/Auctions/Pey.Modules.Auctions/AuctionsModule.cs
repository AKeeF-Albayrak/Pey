using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Pey.Modules.Auctions.Infrastructure;
using Pey.Modules.Auctions.Infrastructure.Storage;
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

        // Singleton: one client keeps its connections open and is safe to share between requests.
        builder.Services.AddSingleton<ImageStorage>();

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

    // Like the migrations: prepares what the module needs, and does nothing if it is already there.
    public static Task EnsureAuctionImageBucketAsync(this WebApplication app) =>
        app.Services.GetRequiredService<ImageStorage>().EnsureBucketAsync();
}
