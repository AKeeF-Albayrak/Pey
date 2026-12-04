using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.Login;

internal sealed record LoginCommand(string Email, string Password) : ICommand<LoginResponse>;

// AccessToken goes in the Authorization header of every request; RefreshToken is only
// sent to /auth/refresh to get a new pair when the access token expires.
internal sealed record LoginResponse(string AccessToken, string RefreshToken);
