namespace Pey.Shared.Authentication;

// Endpoints ask for a policy ("may this user sell?") instead of a role directly.
// If the rule changes later (e.g. a seller also needs a confirmed email), only the
// policy definition in IdentityModule changes, not every endpoint.
public static class Policies
{
    public const string CanBid = "CanBid";
    public const string CanSell = "CanSell";
    public const string AdminOnly = "AdminOnly";
}
