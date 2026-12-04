using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Pey.Modules.Identity.Infrastructure;
using Pey.Shared;

namespace Pey.Modules.Identity;

public static class IdentityModule
{
    public static IHostApplicationBuilder AddIdentityModule(this IHostApplicationBuilder builder)
    {
        // Same database as the other modules, separated by schema.
        builder.AddNpgsqlDbContext<UsersDbContext>("pey", configureDbContextOptions: options =>
            options.UseNpgsql(npgsql =>
                npgsql.MigrationsHistoryTable(HistoryRepository.DefaultTableName, UsersDbContext.Schema)));

        builder.Services.AddModule(typeof(IdentityModule).Assembly);

        return builder;
    }

    // Applies pending migrations; MigrateAsync skips the ones already recorded in the history table.
    public static async Task ApplyIdentityMigrationsAsync(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<UsersDbContext>();

        await dbContext.Database.MigrateAsync();
    }
}
