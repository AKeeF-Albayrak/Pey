using Pey.Shared.Results;

namespace Pey.Modules.Auctions.Domain;

internal static class AuctionErrors
{
    // Validation, not NotFound: the request is wrong (it points to a category that doesn't
    // exist), so 400. The code is the field name, so the frontend shows it under the category box.
    public static readonly Error CategoryNotFound =
        Error.Validation("CategoryId", "Seçilen kategori bulunamadı.");

    public static readonly Error AuctionNotFound = Error.NotFound("Auction.NotFound", "Açık artırma bulunamadı.");
}
