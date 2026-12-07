using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.UpdateProfile;

// What the client sends. It has no UserId on purpose: the user is always the token's owner.
internal sealed record UpdateProfileRequest(string FullName);

internal sealed record UpdateProfileCommand(Guid UserId, string FullName) : ICommand;
