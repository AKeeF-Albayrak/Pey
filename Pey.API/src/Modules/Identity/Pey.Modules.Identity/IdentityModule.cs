using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Pey.Modules.Identity.Domain;
using Pey.Modules.Identity.Infrastructure;
using Pey.Modules.Identity.Infrastructure.Authentication;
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

        // AddIdentityCore registers UserManager without cookie sign-in; we issue JWTs ourselves.
        builder.Services
            .AddIdentityCore<User>(options =>
            {
                options.Password.RequiredLength = 8;
                options.Password.RequireDigit = true;
                options.Password.RequireLowercase = true;
                options.Password.RequireUppercase = true;
                options.Password.RequireNonAlphanumeric = false;

                options.User.RequireUniqueEmail = true;

                // Slows down password guessing: 5 wrong attempts lock the account for 5 minutes.
                options.Lockout.MaxFailedAccessAttempts = 5;
                options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
                options.Lockout.AllowedForNewUsers = true;
            })
            .AddRoles<IdentityRole<Guid>>()
            .AddEntityFrameworkStores<UsersDbContext>();

        // ValidateOnStart: a missing or too-short SigningKey stops the app at startup,
        // instead of failing on the first login.
        builder.Services.AddOptions<JwtOptions>()
            .BindConfiguration(JwtOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();

        builder.Services.AddSingleton<TokenProvider>();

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
