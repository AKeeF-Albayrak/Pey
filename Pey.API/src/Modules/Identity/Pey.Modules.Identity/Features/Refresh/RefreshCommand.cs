using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.Refresh;

internal sealed record RefreshCommand(string RefreshToken) : ICommand<RefreshResponse>;

// A brand new pair: the refresh token sent in the request can't be used again.
internal sealed record RefreshResponse(string AccessToken, string RefreshToken);
