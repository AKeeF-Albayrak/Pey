using Microsoft.EntityFrameworkCore;
using Pey.Modules.Identity.Infrastructure;
using Pey.Modules.Identity.Infrastructure.Authentication;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.Logout;

internal sealed class LogoutHandler(UsersDbContext dbContext, TimeProvider timeProvider)
    : ICommandHandler<LogoutCommand>
{
    public async Task<Result> Handle(LogoutCommand command, CancellationToken cancellationToken)
    {
        var tokenHash = TokenProvider.HashRefreshToken(command.RefreshToken);

        // One UPDATE, no SELECT first: nothing to decide in code, so let the database do it.
        // ReplacedById stays null, which marks this as a logout rather than a rotation.
        await dbContext.RefreshTokens
            .Where(t => t.TokenHash == tokenHash && t.RevokedAt == null)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(t => t.RevokedAt, timeProvider.GetUtcNow()), cancellationToken);

        // Always success, even if nothing was updated: logging out twice, or with an
        // unknown token, leaves the same end state, and the caller learns nothing about tokens.
        return Result.Success();
    }
}
