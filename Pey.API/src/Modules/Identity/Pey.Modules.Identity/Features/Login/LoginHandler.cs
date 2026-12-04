using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Pey.Modules.Identity.Domain;
using Pey.Modules.Identity.Infrastructure;
using Pey.Modules.Identity.Infrastructure.Authentication;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.Login;

internal sealed class LoginHandler(
    UserManager<User> userManager,
    UsersDbContext dbContext,
    TokenProvider tokenProvider,
    IOptions<JwtOptions> jwtOptions,
    TimeProvider timeProvider) : ICommandHandler<LoginCommand, LoginResponse>
{
    public async Task<Result<LoginResponse>> Handle(LoginCommand command, CancellationToken cancellationToken)
    {
        var user = await userManager.FindByEmailAsync(command.Email);

        if (user is null)
        {
            // Hash the password anyway so an unknown email takes as long as a wrong password;
            // otherwise the response time alone would reveal which emails are registered.
            userManager.PasswordHasher.HashPassword(null!, command.Password);
            return UserErrors.InvalidCredentials;
        }

        if (await userManager.IsLockedOutAsync(user))
        {
            return UserErrors.LockedOut;
        }

        if (!await userManager.CheckPasswordAsync(user, command.Password))
        {
            // Counts the failure; the fifth one in a row locks the account (see IdentityModule).
            await userManager.AccessFailedAsync(user);
            return UserErrors.InvalidCredentials;
        }

        await userManager.ResetAccessFailedCountAsync(user);

        var roles = await userManager.GetRolesAsync(user);
        var accessToken = tokenProvider.CreateAccessToken(user, roles);

        // The client gets the token itself; only its hash is stored.
        var refreshToken = TokenProvider.CreateRefreshToken();
        var now = timeProvider.GetUtcNow();

        dbContext.RefreshTokens.Add(new RefreshToken(
            user.Id,
            TokenProvider.HashRefreshToken(refreshToken),
            expiresAt: now.AddDays(jwtOptions.Value.RefreshTokenLifetimeDays),
            createdAt: now));

        await dbContext.SaveChangesAsync(cancellationToken);

        return new LoginResponse(accessToken, refreshToken);
    }
}
