namespace Pey.Shared.Results;

// Carries multiple field errors as a single error (e.g. both "Title" and "StartingPrice" are invalid).
public sealed record ValidationError(Error[] Errors)
    : Error("General.Validation", "Bir veya daha fazla doğrulama hatası oluştu.", ErrorType.Validation);
