using Pey.Shared.Messaging;

namespace Pey.Modules.Identity.Features.GetMe;

internal sealed record GetMeQuery(Guid UserId) : IQuery<MeResponse>;

internal sealed record MeResponse(Guid Id, string Email, string FullName, IReadOnlyList<string> Roles, DateTimeOffset CreatedAt);
