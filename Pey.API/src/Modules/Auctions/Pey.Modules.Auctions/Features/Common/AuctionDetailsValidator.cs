using FluentValidation;

namespace Pey.Modules.Auctions.Features.Common;

// The rules for a seller's input, written once: with a copy in each validator, someone would sooner
// or later change only one of them. abstract: it is never used by itself, only through the two
// small validators that say which command they are for.
internal abstract class AuctionDetailsValidator<T> : AbstractValidator<T>
    where T : IAuctionDetails
{
    private static readonly TimeSpan MinDuration = TimeSpan.FromHours(1);
    private static readonly TimeSpan MaxDuration = TimeSpan.FromDays(30);

    // Validators come from DI like handlers, so they can take services such as TimeProvider.
    protected AuctionDetailsValidator(TimeProvider timeProvider)
    {
        // WithMessage applies to the rule right before it, so each check gets its own message.
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Başlık boş olamaz.")
            .MaximumLength(200).WithMessage("Başlık en fazla 200 karakter olabilir.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Açıklama boş olamaz.")
            .MaximumLength(5000).WithMessage("Açıklama en fazla 5000 karakter olabilir.");

        RuleFor(x => x.CategoryId)
            .NotEmpty().WithMessage("Kategori seçilmelidir.");

        // No NotEmpty on prices: for a decimal it only means "not 0", which GreaterThan(0) already covers.
        RuleFor(x => x.StartingPrice)
            .GreaterThan(0).WithMessage("Başlangıç fiyatı 0'dan büyük olmalı.")
            .PrecisionScale(18, 2, ignoreTrailingZeros: true).WithMessage("Başlangıç fiyatı en fazla 2 ondalık basamak içerebilir.");

        RuleFor(x => x.MinIncrement)
            .GreaterThan(0).WithMessage("Minimum artış 0'dan büyük olmalı.")
            .PrecisionScale(18, 2, ignoreTrailingZeros: true).WithMessage("Minimum artış en fazla 2 ondalık basamak içerebilir.");

        RuleFor(x => x.BuyNowPrice)
            .GreaterThan(x => x.StartingPrice).WithMessage("Hemen al fiyatı başlangıç fiyatından büyük olmalı.")
            .PrecisionScale(18, 2, ignoreTrailingZeros: true).WithMessage("Hemen al fiyatı en fazla 2 ondalık basamak içerebilir.")
            .When(x => x.BuyNowPrice.HasValue);

        // Must(...) with a lambda: GetUtcNow() runs on every validation.
        // GreaterThan(timeProvider.GetUtcNow()) would read the clock once, when the
        // validator is built, and compare later requests against that old moment.
        RuleFor(x => x.StartsAt)
            .Must(startsAt => startsAt > timeProvider.GetUtcNow())
            .WithMessage("Başlangıç zamanı gelecekte olmalı.");

        // The lambda form compares with another property of the same command.
        RuleFor(x => x.EndsAt)
            .GreaterThan(x => x.StartsAt)
            .WithMessage("Bitiş zamanı başlangıç zamanından sonra olmalı.");

        // The rule is on a calculated value (a TimeSpan), not a property, so FluentValidation
        // can't name the field itself; OverridePropertyName puts the error under "EndsAt".
        // When(...) skips it if EndsAt is before StartsAt: the rule above already reports that.
        RuleFor(x => x.EndsAt - x.StartsAt)
            .InclusiveBetween(MinDuration, MaxDuration)
            .WithMessage("Açık artırma süresi en az 1 saat, en fazla 30 gün olmalı.")
            .OverridePropertyName(nameof(IAuctionDetails.EndsAt))
            .When(x => x.EndsAt > x.StartsAt);
    }
}
