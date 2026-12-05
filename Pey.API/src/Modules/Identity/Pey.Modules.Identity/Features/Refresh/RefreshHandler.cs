using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Pey.Modules.Identity.Domain;
using Pey.Modules.Identity.Infrastructure;
using Pey.Modules.Identity.Infrastructure.Authentication;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.Refresh;

internal sealed class RefreshHandler(
    UserManager<User> userManager,
    UsersDbContext dbContext,
    TokenProvider tokenProvider,
    IOptions<JwtOptions> jwtOptions,
    TimeProvider timeProvider) : ICommandHandler<RefreshCommand, RefreshResponse>
{
    public async Task<Result<RefreshResponse>> Handle(RefreshCommand command, CancellationToken cancellationToken)
    {
        // Only hashes are stored, so look the token up by its hash.
        var tokenHash = TokenProvider.HashRefreshToken(command.RefreshToken);
        var current = await dbContext.RefreshTokens
            .SingleOrDefaultAsync(t => t.TokenHash == tokenHash, cancellationToken);

        if (current is null)
        {
            return UserErrors.InvalidRefreshToken;
        }

        var now = timeProvider.GetUtcNow();

        if (current.RevokedAt is not null)
        {
            // A rotated token came back: either the user or a thief already used it.
            // We can't tell which, so end the whole session (FR-04).
            await RevokeDescendantsAsync(current, now, cancellationToken);
            return UserErrors.InvalidRefreshToken;
        }

        if (current.ExpiresAt <= now)
        {
            return UserErrors.InvalidRefreshToken;
        }

        var user = await userManager.FindByIdAsync(current.UserId.ToString());

        if (user is null || await userManager.IsLockedOutAsync(user))
        {
            return UserErrors.InvalidRefreshToken;
        }

        var newRefreshToken = TokenProvider.CreateRefreshToken();
        var replacement = new RefreshToken(
            user.Id,
            TokenProvider.HashRefreshToken(newRefreshToken),
            expiresAt: now.AddDays(jwtOptions.Value.RefreshTokenLifetimeDays),
            createdAt: now);

        // Revoke with a conditional UPDATE instead of a tracked change: if two requests
        // send the same token at the same moment, only one matches "RevokedAt IS NULL".
        // The other one gets 0 rows and is treated as reuse.
        var revoked = await dbContext.RefreshTokens
            .Where(t => t.Id == current.Id && t.RevokedAt == null)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(t => t.RevokedAt, now)
                .SetProperty(t => t.ReplacedById, replacement.Id), cancellationToken);

        if (revoked == 0)
        {
            return UserErrors.InvalidRefreshToken;
        }

        dbContext.RefreshTokens.Add(replacement);
        await dbContext.SaveChangesAsync(cancellationToken);

        var roles = await userManager.GetRolesAsync(user);
        var accessToken = tokenProvider.CreateAccessToken(user, roles);

        return new RefreshResponse(accessToken, newRefreshToken);
    }

    // Walks the rotation chain (token -> its replacement -> ...) and revokes the active one
    // at the end, which is the token currently in use by the user or the attacker.
    private async Task RevokeDescendantsAsync(RefreshToken token, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var next = token;

        while (next.ReplacedById is { } replacedById)
        {
            next = await dbContext.RefreshTokens.SingleOrDefaultAsync(t => t.Id == replacedById, cancellationToken);

            if (next is null)
            {
                break;
            }

            if (next.IsActive(now))
            {
                next.Revoke(now);
            }
        }

        await dbContext.SaveChangesAsync(cancellationToken);
    }
}
