using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Pey.Modules.Identity.Domain;
using Pey.Modules.Identity.Infrastructure.Email;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.ResendConfirmation;

internal sealed class ResendConfirmationHandler(
    UserManager<User> userManager,
    IdentityEmailSender emailSender,
    ILogger<ResendConfirmationHandler> logger) : ICommandHandler<ResendConfirmationCommand>
{
    public async Task<Result> Handle(ResendConfirmationCommand command, CancellationToken cancellationToken)
    {
        var user = await userManager.FindByEmailAsync(command.Email);

        // Unknown and already confirmed emails get the same success response as the rest,
        // so this endpoint can't be used to check which emails have an account.
        if (user is null || user.EmailConfirmed)
        {
            return Result.Success();
        }

        try
        {
            await emailSender.SendConfirmationAsync(user, cancellationToken);
        }
        catch (Exception ex)
        {
            // Not an error for the caller: an error only for existing accounts would reveal them.
            logger.LogWarning(ex, "Could not resend the confirmation email to user {UserId}", user.Id);
        }

        return Result.Success();
    }
}
