using Microsoft.AspNetCore.Identity;

namespace Pey.Modules.Identity.Infrastructure.Authentication;

// ASP.NET Identity's own messages are English and the frontend shows them as they are.
// Only the errors a user can cause are here. nameof(...) keeps the original codes, because
// RegisterHandler uses them to decide which field an error belongs to.
internal sealed class TurkishIdentityErrorDescriber : IdentityErrorDescriber
{
    // The user name is the email in this project, so say "e-posta" and not "kullanıcı adı".
    public override IdentityError InvalidUserName(string? userName) =>
        Create(nameof(InvalidUserName), "E-posta adresi geçersiz bir karakter içeriyor.");

    public override IdentityError InvalidEmail(string? email) =>
        Create(nameof(InvalidEmail), "Geçerli bir e-posta adresi girin.");

    public override IdentityError PasswordTooShort(int length) =>
        Create(nameof(PasswordTooShort), $"Şifre en az {length} karakter olmalı.");

    public override IdentityError PasswordRequiresDigit() =>
        Create(nameof(PasswordRequiresDigit), "Şifrede en az bir rakam olmalı.");

    public override IdentityError PasswordRequiresLower() =>
        Create(nameof(PasswordRequiresLower), "Şifrede en az bir küçük harf (a-z) olmalı.");

    public override IdentityError PasswordRequiresUpper() =>
        Create(nameof(PasswordRequiresUpper), "Şifrede en az bir büyük harf (A-Z) olmalı.");

    private static IdentityError Create(string code, string description) =>
        new() { Code = code, Description = description };
}
