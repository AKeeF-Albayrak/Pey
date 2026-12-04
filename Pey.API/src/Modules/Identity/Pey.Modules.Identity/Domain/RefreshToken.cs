namespace Pey.Modules.Identity.Domain;

internal sealed class RefreshToken
{
    public RefreshToken(Guid userId, string tokenHash, DateTimeOffset expiresAt, DateTimeOffset createdAt)
    {
        Id = Guid.CreateVersion7();
        UserId = userId;
        TokenHash = tokenHash;
        ExpiresAt = expiresAt;
        CreatedAt = createdAt;
    }

    public Guid Id { get; private set; }
    public Guid UserId { get; private set; }

    // SHA-256 of the token the client holds; the token itself is never stored.
    public string TokenHash { get; private set; }

    public DateTimeOffset ExpiresAt { get; private set; }
    public DateTimeOffset? RevokedAt { get; private set; }

    // Set during rotation: points to the token that replaced this one, forming a chain.
    public Guid? ReplacedById { get; private set; }

    public DateTimeOffset CreatedAt { get; private set; }

    public bool IsActive(DateTimeOffset now) => RevokedAt is null && ExpiresAt > now;

    public void Revoke(DateTimeOffset now, Guid? replacedById = null)
    {
        RevokedAt = now;
        ReplacedById = replacedById;
    }
}
