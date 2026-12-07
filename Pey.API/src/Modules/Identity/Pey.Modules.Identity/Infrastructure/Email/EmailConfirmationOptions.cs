using System.ComponentModel.DataAnnotations;

namespace Pey.Modules.Identity.Infrastructure.Email;

internal sealed class EmailConfirmationOptions
{
    public const string SectionName = "EmailConfirmation";

    // Where the link in the email points. Read from configuration, never from the request:
    // a link built from the request's Host header could be pointed at an attacker's site
    // ("host header injection"), and the victim would click a link carrying their own valid token.
    [Required, Url]
    public string LinkBaseUrl { get; init; } = string.Empty;

    [Range(1, 168)]
    public int TokenLifetimeHours { get; init; }
}
