namespace Pey.Shared.Email;

// Modules depend on this interface, not on MailKit; tests can swap in a fake,
// and in Phase 5 sending moves behind the Notifications module without touching callers.
public interface IEmailSender
{
    Task SendAsync(string to, string subject, string htmlBody, CancellationToken cancellationToken = default);
}
