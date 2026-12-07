using System.ComponentModel.DataAnnotations;

namespace Pey.Shared.Email;

public sealed class EmailOptions
{
    public const string SectionName = "Email";

    // In development the AppHost sets these to the Mailpit container (Email__SmtpHost / Email__SmtpPort).
    [Required]
    public string SmtpHost { get; init; } = string.Empty;

    [Range(1, 65535)]
    public int SmtpPort { get; init; }

    [Required, EmailAddress]
    public string FromAddress { get; init; } = string.Empty;

    [Required]
    public string FromName { get; init; } = string.Empty;
}
