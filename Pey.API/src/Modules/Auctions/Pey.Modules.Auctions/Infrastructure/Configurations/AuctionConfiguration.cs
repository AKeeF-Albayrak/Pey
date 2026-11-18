using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Pey.Modules.Auctions.Domain;

namespace Pey.Modules.Auctions.Infrastructure.Configurations;

internal sealed class AuctionConfiguration : IEntityTypeConfiguration<Auction>
{
    public void Configure(EntityTypeBuilder<Auction> builder)
    {
        builder.HasKey(a => a.Id);
        builder.Property(a => a.Id).ValueGeneratedNever();

        builder.Property(a => a.Title).HasMaxLength(200).IsRequired();
        builder.Property(a => a.Description).HasMaxLength(5000).IsRequired();

        // Money is always numeric(18,2); never float/double.
        builder.Property(a => a.StartingPrice).HasPrecision(18, 2);
        builder.Property(a => a.MinIncrement).HasPrecision(18, 2);
        builder.Property(a => a.BuyNowPrice).HasPrecision(18, 2);
        builder.Property(a => a.CurrentPrice).HasPrecision(18, 2);

        builder.Property(a => a.Status)
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(a => a.CloseJobId).HasMaxLength(100);

        // Npgsql maps a uint row version to the xmin system column; no real column is created.
        builder.Property(a => a.RowVersion).IsRowVersion();

        builder.HasOne<Category>()
            .WithMany()
            .HasForeignKey(a => a.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(a => a.Images)
            .WithOne()
            .HasForeignKey(i => i.AuctionId)
            .OnDelete(DeleteBehavior.Cascade);

        // SellerId has no foreign key on purpose: users live in the Identity module's schema.
        builder.HasIndex(a => a.SellerId);

        // Listing pages filter by status and sort by end time ("ending soon").
        builder.HasIndex(a => new { a.Status, a.EndsAt });
    }
}
