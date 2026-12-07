using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.Register;

// Returns nothing: a new user's id would differ from the "email already taken" answer,
// which must look exactly the same (see RegisterHandler).
internal sealed record RegisterCommand(string Email, string Password, string FullName) : ICommand;
