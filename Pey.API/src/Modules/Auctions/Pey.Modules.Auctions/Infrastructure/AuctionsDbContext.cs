using Microsoft.EntityFrameworkCore;
using Pey.Modules.Auctions.Domain;

namespace Pey.Modules.Auctions.Infrastructure;

internal sealed class AuctionsDbContext(DbContextOptions<AuctionsDbContext> options) : DbContext(options)
{
    // All of this module's tables live in this schema; other modules never access it directly.
    public const string Schema = "auctions";

    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Auction> Auctions => Set<Auction>();
    public DbSet<WatchlistItem> Watchlist => Set<WatchlistItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema(Schema);

        // Applies every IEntityTypeConfiguration class under Infrastructure/Configurations.
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AuctionsDbContext).Assembly);
    }
}
