namespace Pey.Modules.Auctions.Domain;

internal sealed class Category
{
    public Category(string name, string slug)
    {
        // The Id is generated in the app before reaching the database. v7 is time-ordered, so it is index-friendly.
        Id = Guid.CreateVersion7();
        Name = name;
        Slug = slug;
    }

    public Guid Id { get; private set; }
    public string Name { get; private set; }
    public string Slug { get; private set; }
}
