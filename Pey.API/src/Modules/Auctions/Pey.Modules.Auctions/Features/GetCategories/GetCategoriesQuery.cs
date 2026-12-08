using Pey.Shared.Messaging;

namespace Pey.Modules.Auctions.Features.GetCategories;

// No parameters: the list is the same for everyone.
internal sealed record GetCategoriesQuery : IQuery<IReadOnlyList<CategoryResponse>>;

// A separate response type instead of the Category entity, so adding a column to the
// table never changes the API by accident.
internal sealed record CategoryResponse(Guid Id, string Name, string Slug);
