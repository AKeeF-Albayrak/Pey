using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.ConfirmEmail;

internal sealed record ConfirmEmailCommand(Guid UserId, string Token) : ICommand;
