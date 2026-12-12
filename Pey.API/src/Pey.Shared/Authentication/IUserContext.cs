namespace Pey.Shared.Authentication;

// The user making the current request, read from the access token. Any module can inject it.
public interface IUserContext
{
    Guid UserId { get; }

    Guid? UserIdOrNull { get; }
}
