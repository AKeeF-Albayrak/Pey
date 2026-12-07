using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using Pey.Modules.Identity.Domain;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.ConfirmEmail;

internal sealed class ConfirmEmailHandler(UserManager<User> userManager) : ICommandHandler<ConfirmEmailCommand>
{
    public async Task<Result> Handle(ConfirmEmailCommand command, CancellationToken cancellationToken)
    {
        var user = await userManager.FindByIdAsync(command.UserId.ToString());

        if (user is null)
        {
            return UserErrors.InvalidConfirmationLink;
        }

        // Clicking the link twice (or a mail scanner opening it first) is not an error.
        if (user.EmailConfirmed)
        {
            return Result.Success();
        }

        string token;
        try
        {
            // Reverses the Base64Url encoding done in IdentityEmailSender.
            token = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(command.Token));
        }
        catch (FormatException)
        {
            return UserErrors.InvalidConfirmationLink;
        }

        // Checks the signature, the expiry and that the token belongs to this user; sets EmailConfirmed.
        var confirmed = await userManager.ConfirmEmailAsync(user, token);

        return confirmed.Succeeded
            ? Result.Success()
            : UserErrors.InvalidConfirmationLink;
    }
}
