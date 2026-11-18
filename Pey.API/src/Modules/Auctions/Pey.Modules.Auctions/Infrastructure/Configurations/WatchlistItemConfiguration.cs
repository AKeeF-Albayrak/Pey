using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Pey.Modules.Auctions.Domain;

namespace Pey.Modules.Auctions.Infrastructure.Configurations;

internal sealed class WatchlistItemConfiguration : IEntityTypeConfiguration<WatchlistItem>
{
    public void Configure(EntityTypeBuilder<WatchlistItem> builder)
    {
        builder.ToTable("Watchlist");

        // Composite key: a user can watch the same auction only once.
        builder.HasKey(w => new { w.UserId, w.AuctionId });

        builder.HasOne<Auction>()
            .WithMany()
            .HasForeignKey(w => w.AuctionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
