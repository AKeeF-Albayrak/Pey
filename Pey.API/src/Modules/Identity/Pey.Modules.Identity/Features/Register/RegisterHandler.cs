using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Pey.Modules.Identity.Domain;
using Pey.Modules.Identity.Infrastructure;
using Pey.Modules.Identity.Infrastructure.Email;
using Pey.Shared.Authentication;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.Register;

// A taken email gets the same response as a successful registration, so the endpoint can't be
// used to find out who has an account (user enumeration). The difference only shows up in the
// inbox: a new user gets a confirmation link, an existing one gets "you already have an account".
internal sealed class RegisterHandler(
    UserManager<User> userManager,
    UsersDbContext dbContext,
    IdentityEmailSender emailSender,
    TimeProvider timeProvider,
    ILogger<RegisterHandler> logger) : ICommandHandler<RegisterCommand>
{
    public async Task<Result> Handle(RegisterCommand command, CancellationToken cancellationToken)
    {
        var outcome = await CreateUserAsync(command, cancellationToken);

        if (outcome.Failure is not null)
        {
            return outcome.Failure;
        }

        // After the commit, never inside the transaction: an SMTP call can be slow, and a
        // mail must not go out for a user whose transaction later rolls back.
        // A mail failure doesn't fail the request: for a new user the account exists and they
        // can ask for a new link; and an error only for taken emails would reveal them.
        // Phase 5 replaces this with a retried background job (outbox).
        try
        {
            await SendEmailAsync(outcome, command.Email, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not send the registration email");
        }

        return Result.Success();
    }

    private async Task SendEmailAsync(CreateOutcome outcome, string email, CancellationToken cancellationToken)
    {
        if (outcome.CreatedUser is not null)
        {
            await emailSender.SendConfirmationAsync(outcome.CreatedUser, cancellationToken);
            return;
        }

        // The email was taken. Load the existing account to pick the right mail.
        var existing = await userManager.FindByEmailAsync(email);

        if (existing is null)
        {
            return;
        }

        // Registered before but never confirmed: the person most likely lost the first mail,
        // so a fresh confirmation link is the helpful answer.
        if (existing.EmailConfirmed)
        {
            await emailSender.SendAccountExistsAsync(existing, cancellationToken);
        }
        else
        {
            await emailSender.SendConfirmationAsync(existing, cancellationToken);
        }
    }

    private async Task<CreateOutcome> CreateUserAsync(RegisterCommand command, CancellationToken cancellationToken)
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
            // The password is hashed in both cases, so a taken email doesn't answer noticeably faster.
            var created = await userManager.CreateAsync(user, command.Password);

            if (!created.Succeeded)
            {
                // Disposing the transaction without committing rolls it back.
                return ToOutcome(created);
            }

            // Everyone starts as a buyer; selling requires a confirmed email (BecomeSeller).
            var roleAdded = await userManager.AddToRoleAsync(user, Roles.Buyer);

            if (!roleAdded.Succeeded)
            {
                // The role is seeded by a migration, so this means a broken database, not bad input.
                throw new InvalidOperationException(
                    $"Could not add the {Roles.Buyer} role: {string.Join(", ", roleAdded.Errors.Select(e => e.Code))}");
            }

            await transaction.CommitAsync(cancellationToken);

            return new CreateOutcome(user, Failure: null);
        });
    }

    private static CreateOutcome ToOutcome(IdentityResult result)
    {
        // UserName is the email too, so a taken email reports DuplicateUserName as well as DuplicateEmail.
        var otherErrors = result.Errors
            .Where(e => e.Code is not (nameof(IdentityErrorDescriber.DuplicateEmail)
                                    or nameof(IdentityErrorDescriber.DuplicateUserName)))
            .ToList();

        // Order matters: other errors (weak password, invalid email) must win over "taken".
        // Otherwise sending a taken email with a weak password would get 202 while a free email
        // with the same password gets 400, and the difference would reveal the account again.
        if (otherErrors.Count == 0)
        {
            return new CreateOutcome(CreatedUser: null, Failure: null);
        }

        // Keyed by the field they belong to, so the frontend can show each error below its input.
        // Password rule codes all start with "Password"; the rest (e.g. InvalidUserName for
        // characters Identity doesn't allow) are about the email.
        var failure = new ValidationError(otherErrors
            .Select(e => Error.Validation(
                e.Code.StartsWith("Password", StringComparison.Ordinal)
                    ? nameof(RegisterCommand.Password)
                    : nameof(RegisterCommand.Email),
                e.Description))
            .ToArray());

        return new CreateOutcome(CreatedUser: null, Failure: failure);
    }

    // CreatedUser null and Failure null means the email was already taken.
    private sealed record CreateOutcome(User? CreatedUser, Error? Failure);
}
