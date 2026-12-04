using Pey.Shared.Results;

namespace Pey.Modules.Identity.Domain;

internal static class UserErrors
{
    public static readonly Error EmailAlreadyTaken =
        Error.Conflict("User.EmailAlreadyTaken", "Bu e-posta adresi zaten kayıtlı.");

    // Deliberately the same for "no such email" and "wrong password", so the response
    // doesn't reveal which emails have an account.
    public static readonly Error InvalidCredentials =
        Error.Unauthorized("User.InvalidCredentials", "E-posta veya şifre hatalı.");

    public static readonly Error LockedOut =
        Error.Unauthorized("User.LockedOut", "Çok fazla hatalı deneme yapıldı. Lütfen birkaç dakika sonra tekrar deneyin.");
}
