using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Pey.Modules.Identity.Domain;
using Pey.Modules.Identity.Infrastructure;
using Pey.Modules.Identity.Infrastructure.Authentication;
using Pey.Modules.Identity.Infrastructure.Email;
using Pey.Shared;
using Pey.Shared.Authentication;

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

                // The user name is the email. The default list lacks characters that are valid in an
                // email, such as the ' in o'neil@example.com. This is still a list of allowed ones:
                // spaces, quotes, < and > stay out.
                options.User.AllowedUserNameCharacters =
                    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789" +
                    "@.!#$%&'*+-/=?^_`{|}~";

                // Slows down password guessing: 5 wrong attempts lock the account for 5 minutes.
                options.Lockout.MaxFailedAccessAttempts = 5;
                options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);
                options.Lockout.AllowedForNewUsers = true;
            })
            .AddRoles<IdentityRole<Guid>>()
            .AddEntityFrameworkStores<UsersDbContext>()
            .AddErrorDescriber<TurkishIdentityErrorDescriber>()
            // Generates and checks the email confirmation tokens (AddIdentityCore leaves it out).
            .AddDefaultTokenProviders();

        builder.Services.AddOptions<EmailConfirmationOptions>()
            .BindConfiguration(EmailConfirmationOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();

        // How long a confirmation link stays valid (default would be 1 day).
        builder.Services.AddOptions<DataProtectionTokenProviderOptions>()
            .Configure<IOptions<EmailConfirmationOptions>>((tokens, confirmation) =>
                tokens.TokenLifespan = TimeSpan.FromHours(confirmation.Value.TokenLifetimeHours));

        builder.Services.AddScoped<IdentityEmailSender>();

        // ValidateOnStart: a missing or too-short SigningKey stops the app at startup,
        // instead of failing on the first login.
        builder.Services.AddOptions<JwtOptions>()
            .BindConfiguration(JwtOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();

        builder.Services.AddSingleton<TokenProvider>();

        // Validates the "Authorization: Bearer <token>" header on every request.
        builder.Services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer();

        // Configured through options so it can read the validated JwtOptions from DI.
        builder.Services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
            .Configure<IOptions<JwtOptions>>((bearer, jwtOptions) =>
            {
                var jwt = jwtOptions.Value;

                // Keep claim names as they are in the token ("sub", "role") instead of
                // mapping them to long Microsoft URIs.
                bearer.MapInboundClaims = false;

                bearer.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = jwt.Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwt.Audience,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.SigningKey)),
                    ValidateLifetime = true,

                    // Default is 5 minutes, which would stretch a 15-minute token to 20.
                    ClockSkew = TimeSpan.FromSeconds(30),

                    NameClaimType = JwtRegisteredClaimNames.Sub,
                    RoleClaimType = TokenProvider.RoleClaimType
                };
            });

        // The only place that maps policies to roles. Endpoints use
        // .RequireAuthorization(Policies.CanSell) and don't know which roles are behind it.
        builder.Services.AddAuthorizationBuilder()
            .AddPolicy(Policies.CanBid, policy => policy.RequireRole(Roles.Buyer))
            .AddPolicy(Policies.CanSell, policy => policy.RequireRole(Roles.Seller))
            .AddPolicy(Policies.AdminOnly, policy => policy.RequireRole(Roles.Admin));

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
