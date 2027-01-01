using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Domain;

internal static class AuctionErrors
{
    // Validation, not NotFound: the request is wrong (it points to a category that doesn't
    // exist), so 400. The code is the field name, so the frontend shows it under the category box.
    public static readonly Error CategoryNotFound =
        Error.Validation("CategoryId", "Seçilen kategori bulunamadı.");

    public static readonly Error AuctionNotFound = Error.NotFound("Auction.NotFound", "Açık artırma bulunamadı.");

    // Conflict (409): the request itself is fine, but the auction's current state doesn't allow it.
    public static readonly Error NotDraft =
        Error.Conflict("Auction.NotDraft", "Yalnızca taslak ilanlar yayınlanabilir.");

    public static readonly Error NotEditable =
        Error.Conflict("Auction.NotEditable", "Başlamış veya bitmiş bir ilan düzenlenemez.");

    public static readonly Error StartTimePassed =
        Error.Conflict("Auction.StartTimePassed", "Başlangıç zamanı geçmiş. Yayınlamak için ilanı düzenleyip ileri bir zaman seç.");

    public static readonly Error NotCancellable =
        Error.Conflict("Auction.NotCancellable", "Yalnızca yayındaki ilanlar iptal edilebilir.");

    public static readonly Error HasBids =
        Error.Conflict("Auction.HasBids", "Teklif gelmiş bir ilan iptal edilemez.");

    public static readonly Error TooManyImages =
        Error.Conflict("Auction.TooManyImages", "Bir ilana en fazla 8 fotoğraf eklenebilir.");

    public static readonly Error ImageNotFound =
        Error.NotFound("Auction.ImageNotFound", "Fotoğraf bulunamadı.");

    public static readonly Error ImageNotUploaded =
        Error.Conflict("Auction.ImageNotUploaded", "Fotoğraf yüklenmemiş. Lütfen tekrar dene.");

    public static readonly Error ChangedMeanwhile =
        Error.Conflict("Auction.ChangedMeanwhile", "Bu ilan az önce değişti. Güncel halini kontrol edip tekrar dene.");
}
