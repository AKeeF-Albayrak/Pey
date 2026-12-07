using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Pey.Modules.Identity.Domain;
using Pey.Modules.Identity.Infrastructure;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.ChangePassword;

internal sealed class ChangePasswordHandler(
    UserManager<User> userManager,
    UsersDbContext dbContext,
    TimeProvider timeProvider) : ICommandHandler<ChangePasswordCommand>
{
    public async Task<Result> Handle(ChangePasswordCommand command, CancellationToken cancellationToken)
    {
        var user = await userManager.FindByIdAsync(command.UserId.ToString());

        if (user is null)
        {
            return UserErrors.NotFound;
        }

        // Someone holding a stolen access token could use this endpoint to guess the password,
        // so failures count toward the same lockout as login.
        if (await userManager.IsLockedOutAsync(user))
        {
            return new ValidationError([UserErrors.CurrentPasswordLockedOut]);
        }

        if (!await userManager.CheckPasswordAsync(user, command.CurrentPassword))
        {
            await userManager.AccessFailedAsync(user);
            return new ValidationError([UserErrors.InvalidCurrentPassword]);
        }

        await userManager.ResetAccessFailedCountAsync(user);

        // Changing the password and ending the sessions belong together: if the password
        // changed because it leaked, the attacker's refresh tokens must die with it.
        var strategy = dbContext.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);

            // Checks the password rules, hashes the new password and saves.
            var changed = await userManager.ChangePasswordAsync(user, command.CurrentPassword, command.NewPassword);

            if (!changed.Succeeded)
            {
                return (Result)new ValidationError(changed.Errors
                    .Select(e => Error.Validation(nameof(ChangePasswordCommand.NewPassword), e.Description))
                    .ToArray());
            }

            // Every device, this one included, must log in again with the new password.
            await dbContext.RefreshTokens
                .Where(t => t.UserId == user.Id && t.RevokedAt == null)
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(t => t.RevokedAt, timeProvider.GetUtcNow()), cancellationToken);

            await transaction.CommitAsync(cancellationToken);

            return Result.Success();
        });
    }
}
