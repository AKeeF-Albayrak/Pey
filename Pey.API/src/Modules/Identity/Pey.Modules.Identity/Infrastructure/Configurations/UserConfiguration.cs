using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Pey.Modules.Identity.Domain;

namespace Pey.Modules.Identity.Infrastructure.Configurations;

// Adjusts what IdentityDbContext already defined for AspNetUsers; applied after base.OnModelCreating.
internal sealed class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        // The Id is generated in the User ctor, so EF must not try to generate it.
        builder.Property(u => u.Id).ValueGeneratedNever();

        builder.Property(u => u.FullName).HasMaxLength(100).IsRequired();
    }
}
