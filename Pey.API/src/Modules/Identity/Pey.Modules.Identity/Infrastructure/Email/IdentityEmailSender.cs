using System.Net;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Options;
using Pey.Modules.Identity.Domain;
using Pey.Shared.Email;

namespace Pey.Modules.Identity.Infrastructure.Email;

// All emails the Identity module sends, so their content is built in one place.
internal sealed class IdentityEmailSender(
    UserManager<User> userManager,
    IEmailSender emailSender,
    IOptions<EmailConfirmationOptions> options)
{
    public async Task SendConfirmationAsync(User user, CancellationToken cancellationToken)
    {
        // Signed and time-limited by ASP.NET Data Protection; nothing to store in the database.
        // It also embeds the user's security stamp, so changing the password invalidates old links.
        var token = await userManager.GenerateEmailConfirmationTokenAsync(user);

        // The raw token contains '+', '/' and '='; Base64Url makes it safe inside a URL.
        var encodedToken = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));

        var link = QueryHelpers.AddQueryString(options.Value.LinkBaseUrl, new Dictionary<string, string?>
        {
            ["userId"] = user.Id.ToString(),
            ["token"] = encodedToken
        });

        // FullName is typed by the user. Without encoding, a name like "<a href=...>" would put
        // the attacker's HTML into an email that comes from us.
        var body = $"""
            <p>Merhaba {WebUtility.HtmlEncode(user.FullName)},</p>
            <p>Pey hesabınızı doğrulamak için aşağıdaki bağlantıya tıklayın:</p>
            <p><a href="{WebUtility.HtmlEncode(link)}">E-posta adresimi doğrula</a></p>
            <p>Bağlantı {options.Value.TokenLifetimeHours} saat geçerlidir. Bu hesabı siz oluşturmadıysanız bu e-postayı yok sayabilirsiniz.</p>
            """;

        await emailSender.SendAsync(user.Email!, "Pey: E-posta adresinizi doğrulayın", body, cancellationToken);
    }

    // Sent when someone registers with an email that already has a confirmed account.
    // The API answers that request exactly like a new registration; only the inbox owner
    // learns what really happened.
    public async Task SendAccountExistsAsync(User user, CancellationToken cancellationToken)
    {
        var body = $"""
            <p>Merhaba {WebUtility.HtmlEncode(user.FullName)},</p>
            <p>Bu e-posta adresiyle Pey'e yeniden kayıt olunmaya çalışıldı, ancak adresinize bağlı bir hesap zaten var.</p>
            <p>Siz denediyseniz mevcut şifrenizle giriş yapabilirsiniz. Bu isteği siz yapmadıysanız bu e-postayı yok sayabilirsiniz; hesabınızda bir değişiklik yapılmadı.</p>
            """;

        await emailSender.SendAsync(user.Email!, "Pey: Bu adresle zaten bir hesabınız var", body, cancellationToken);
    }
}
