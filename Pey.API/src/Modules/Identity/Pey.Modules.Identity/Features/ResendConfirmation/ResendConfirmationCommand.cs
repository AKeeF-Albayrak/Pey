using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.ResendConfirmation;

internal sealed record ResendConfirmationCommand(string Email) : ICommand;
