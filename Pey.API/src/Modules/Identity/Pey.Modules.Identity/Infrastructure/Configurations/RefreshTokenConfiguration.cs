using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Pey.Modules.Identity.Domain;

namespace Pey.Modules.Identity.Infrastructure.Configurations;

internal sealed class RefreshTokenConfiguration : IEntityTypeConfiguration<RefreshToken>
{
    public void Configure(EntityTypeBuilder<RefreshToken> builder)
    {
        builder.ToTable("RefreshTokens");

        builder.HasKey(t => t.Id);
        builder.Property(t => t.Id).ValueGeneratedNever();

        // SHA-256 as hex is always 64 characters.
        builder.Property(t => t.TokenHash).HasMaxLength(64).IsFixedLength().IsRequired();

        // Every refresh request looks a token up by its hash.
        builder.HasIndex(t => t.TokenHash).IsUnique();

        // Same module, so a real foreign key; deleting a user deletes their tokens.
        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(t => t.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
