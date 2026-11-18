using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Pey.Modules.Auctions.Domain;

namespace Pey.Modules.Auctions.Infrastructure.Configurations;

internal sealed class AuctionImageConfiguration : IEntityTypeConfiguration<AuctionImage>
{
    public void Configure(EntityTypeBuilder<AuctionImage> builder)
    {
        builder.ToTable("AuctionImages");

        builder.HasKey(i => i.Id);
        builder.Property(i => i.Id).ValueGeneratedNever();

        builder.Property(i => i.ObjectKey).HasMaxLength(500).IsRequired();
    }
}
