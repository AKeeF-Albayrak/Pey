using Microsoft.AspNetCore.Http;

namespace Pey.Shared.Authentication;

internal sealed class UserContext(IHttpContextAccessor httpContextAccessor) : IUserContext
{
    // The standard JWT "subject" claim; the Identity module puts the user id there.
    private const string SubjectClaimType = "sub";

    // Only valid on endpoints that require authorization; on anonymous ones there is no token.
    public Guid UserId =>
        Guid.TryParse(httpContextAccessor.HttpContext?.User.FindFirst(SubjectClaimType)?.Value, out var userId)
            ? userId
            : throw new InvalidOperationException("No authenticated user in the current request.");

    public Guid? UserIdOrNull =>
    Guid.TryParse(httpContextAccessor.HttpContext?.User.FindFirst(SubjectClaimType)?.Value, out var userId)
        ? userId
        : null;
}
