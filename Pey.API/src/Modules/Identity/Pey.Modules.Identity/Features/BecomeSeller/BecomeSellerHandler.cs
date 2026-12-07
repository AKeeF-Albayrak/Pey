using Microsoft.AspNetCore.Identity;
using Pey.Modules.Identity.Domain;
using Pey.Shared.Authentication;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.BecomeSeller;

internal sealed class BecomeSellerHandler(UserManager<User> userManager) : ICommandHandler<BecomeSellerCommand>
{
    public async Task<Result> Handle(BecomeSellerCommand command, CancellationToken cancellationToken)
    {
        var user = await userManager.FindByIdAsync(command.UserId.ToString());

        if (user is null)
        {
            return UserErrors.NotFound;
        }

        // Product rule: only verified accounts can sell. Read from the database, not the token,
        // so a confirmation that happened a minute ago already counts.
        if (!user.EmailConfirmed)
        {
            return UserErrors.EmailNotConfirmed;
        }

        // Asking twice is fine; the end state is the same.
        if (await userManager.IsInRoleAsync(user, Roles.Seller))
        {
            return Result.Success();
        }

        var added = await userManager.AddToRoleAsync(user, Roles.Seller);

        if (!added.Succeeded)
        {
            throw new InvalidOperationException(
                $"Could not add the {Roles.Seller} role: {string.Join(", ", added.Errors.Select(e => e.Code))}");
        }

        return Result.Success();
    }
}
