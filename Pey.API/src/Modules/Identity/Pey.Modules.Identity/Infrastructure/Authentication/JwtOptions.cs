using System.ComponentModel.DataAnnotations;

namespace Pey.Modules.Identity.Infrastructure.Authentication;

// Bound from the "Jwt" configuration section. SigningKey comes from user-secrets, never appsettings.
internal sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    [Required]
    public string Issuer { get; init; } = null!;

    [Required]
    public string Audience { get; init; } = null!;

    // HMAC-SHA256 needs a key of at least 256 bits (32 bytes).
    [Required, MinLength(32)]
    public string SigningKey { get; init; } = null!;

    [Range(1, 60)]
    public int AccessTokenLifetimeMinutes { get; init; }

    [Range(1, 30)]
    public int RefreshTokenLifetimeDays { get; init; }
}
