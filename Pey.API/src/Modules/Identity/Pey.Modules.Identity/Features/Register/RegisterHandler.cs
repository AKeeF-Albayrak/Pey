using Microsoft.AspNetCore.Identity;
using Pey.Modules.Identity.Domain;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.Register;

internal sealed class RegisterHandler(UserManager<User> userManager, TimeProvider timeProvider)
    : ICommandHandler<RegisterCommand, Guid>
{
    public async Task<Result<Guid>> Handle(RegisterCommand command, CancellationToken cancellationToken)
    {
        var user = new User(command.Email, command.FullName, timeProvider.GetUtcNow());

        // Hashes the password, checks the password rules and uniqueness, then saves the user.
        var result = await userManager.CreateAsync(user, command.Password);

        if (result.Succeeded)
        {
            return user.Id;
        }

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
