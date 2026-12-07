using Pey.Shared.Results;

namespace Pey.Modules.Identity.Domain;

internal static class UserErrors
{
    // Deliberately the same for "no such email" and "wrong password", so the response
    // doesn't reveal which emails have an account.
    public static readonly Error InvalidCredentials =
        Error.Unauthorized("User.InvalidCredentials", "E-posta veya şifre hatalı.");

    public static readonly Error NotFound =
        Error.NotFound("User.NotFound", "Kullanıcı bulunamadı.");

    public static readonly Error LockedOut =
        Error.Unauthorized("User.LockedOut", "Çok fazla hatalı deneme yapıldı. Lütfen birkaç dakika sonra tekrar deneyin.");

    // One message for unknown, expired, revoked and reused tokens: the client's answer
    // is the same in every case (log in again), and an attacker learns nothing.
    // Validation errors keyed by the field name, so the frontend shows them under that input.
    // Not 401: the user IS authenticated, and a 401 would make the client think the token expired.
    public static readonly Error InvalidCurrentPassword =
        Error.Validation("CurrentPassword", "Mevcut şifre hatalı.");

    public static readonly Error CurrentPasswordLockedOut =
        Error.Validation("CurrentPassword", "Çok fazla hatalı deneme yapıldı. Lütfen birkaç dakika sonra tekrar deneyin.");

    // Same message for an unknown user, a bad token and an expired one: the fix is always
    // "request a new link", and the response doesn't reveal which user ids exist.
    public static readonly Error InvalidConfirmationLink =
        Error.Validation("User.InvalidConfirmationLink", "Doğrulama bağlantısı geçersiz veya süresi dolmuş. Lütfen yeni bir bağlantı isteyin.");

    public static readonly Error EmailNotConfirmed =
        Error.Forbidden("User.EmailNotConfirmed", "Satıcı olabilmek için önce e-posta adresinizi doğrulamanız gerekiyor.");

    public static readonly Error InvalidRefreshToken =
        Error.Unauthorized("User.InvalidRefreshToken", "Oturumunuzun süresi doldu. Lütfen tekrar giriş yapın.");
}
