namespace Pey.Shared.Results;

// One page of a longer list. Generic (<T>), so every paged list in every module (auctions, bids,
// notifications) returns the same JSON shape and the frontend needs only one pagination component.
public sealed record PagedResponse<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    int TotalCount) // Rows matching the filter on ALL pages, not just the ones in Items.
{
    // Calculated from the values above, so it is not a constructor parameter: nobody can pass a
    // number that contradicts TotalCount. It still appears in the JSON like any other property.
    // The (double) cast matters: 21 / 20 in int division is 1, but 21 items need 2 pages.
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);

    // Lets the frontend decide whether to show the "next" button.
    public bool HasNextPage => Page < TotalPages;
}
