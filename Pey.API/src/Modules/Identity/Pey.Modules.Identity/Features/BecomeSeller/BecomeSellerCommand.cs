using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.BecomeSeller;

internal sealed record BecomeSellerCommand(Guid UserId) : ICommand;
