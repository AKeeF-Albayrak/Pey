using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.Logout;

internal sealed record LogoutCommand(string RefreshToken) : ICommand;
