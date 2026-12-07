using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.ChangePassword;

internal sealed record ChangePasswordRequest(string CurrentPassword, string NewPassword);

internal sealed record ChangePasswordCommand(Guid UserId, string CurrentPassword, string NewPassword) : ICommand;
