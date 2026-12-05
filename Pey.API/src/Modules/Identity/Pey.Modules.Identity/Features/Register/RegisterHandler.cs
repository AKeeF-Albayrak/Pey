using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Pey.Modules.Identity.Domain;
using Pey.Modules.Identity.Infrastructure;
using Pey.Shared.Authentication;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.Register;

internal sealed class RegisterHandler(
    UserManager<User> userManager,
    UsersDbContext dbContext,
    TimeProvider timeProvider) : ICommandHandler<RegisterCommand, Guid>
{
    public async Task<Result<Guid>> Handle(RegisterCommand command, CancellationToken cancellationToken)
    {
        // CreateAsync and AddToRoleAsync each save on their own. The transaction makes them
        // all-or-nothing, so a failure in between can't leave a user without a role.
        // Aspire turns on automatic retries for the DbContext; a manual transaction must then
        // run inside the execution strategy, which can retry the whole block as one unit.
        var strategy = dbContext.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);

            // Created inside the block so a retry starts from a fresh object.
            var user = new User(command.Email, command.FullName, timeProvider.GetUtcNow());

            // Hashes the password, checks the password rules and uniqueness, then saves the user.
            var created = await userManager.CreateAsync(user, command.Password);

            if (!created.Succeeded)
            {
                // Disposing the transaction without committing rolls it back.
                return ToFailure(created);
            }

            // Everyone starts as a buyer; selling requires a verified account (added later).
            var roleAdded = await userManager.AddToRoleAsync(user, Roles.Buyer);

            if (!roleAdded.Succeeded)
            {
                // The role is seeded by a migration, so this means a broken database, not bad input.
                throw new InvalidOperationException(
                    $"Could not add the {Roles.Buyer} role: {string.Join(", ", roleAdded.Errors.Select(e => e.Code))}");
            }

            await transaction.CommitAsync(cancellationToken);

            return Result.Success(user.Id);
        });
    }

    private static Result<Guid> ToFailure(IdentityResult result)
    {
        // UserName is the email too, so a taken email reports DuplicateUserName as well as DuplicateEmail.
        if (result.Errors.Any(e => e.Code is nameof(IdentityErrorDescriber.DuplicateEmail)
                                          or nameof(IdentityErrorDescriber.DuplicateUserName)))
        {
            return UserErrors.EmailAlreadyTaken;
        }

        // Keyed by the field they belong to, so the frontend can show each error below its input.
        // Password rule codes all start with "Password"; the rest (e.g. InvalidUserName for
        // characters Identity doesn't allow) are about the email.
        return new ValidationError(result.Errors
            .Select(e => Error.Validation(
                e.Code.StartsWith("Password", StringComparison.Ordinal)
                    ? nameof(RegisterCommand.Password)
                    : nameof(RegisterCommand.Email),
                e.Description))
            .ToArray());
    }
}
