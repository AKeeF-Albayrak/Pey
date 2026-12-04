using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.Register;

// Returns the new user's id.
internal sealed record RegisterCommand(string Email, string Password, string FullName) : ICommand<Guid>;
