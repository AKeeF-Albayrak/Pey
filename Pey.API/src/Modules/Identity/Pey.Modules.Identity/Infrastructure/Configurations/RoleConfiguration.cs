using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Pey.Shared.Authentication;

namespace Pey.Modules.Identity.Infrastructure.Configurations;

internal sealed class RoleConfiguration : IEntityTypeConfiguration<IdentityRole<Guid>>
{
    // Fixed values: HasData compares them with the model snapshot on every "migrations add".
    // A new Guid or stamp each time would make EF generate a pointless update migration.
    public static readonly Guid BuyerId = new("f92023ef-d6af-4c70-b8b9-6b8032cec39d");
    public static readonly Guid SellerId = new("deb58f50-e3af-4caa-9b0e-56fefeea6f19");
    public static readonly Guid AdminId = new("53272723-c29e-4eee-969d-3f865241d3e7");

    public void Configure(EntityTypeBuilder<IdentityRole<Guid>> builder)
    {
        // Part of the migration, so the roles exist in every environment the migrations run in,
        // not only where some startup code happened to run.
        builder.HasData(
            CreateRole(BuyerId, Roles.Buyer),
            CreateRole(SellerId, Roles.Seller),
            CreateRole(AdminId, Roles.Admin));
    }

    private static IdentityRole<Guid> CreateRole(Guid id, string name) => new()
    {
        Id = id,
        Name = name,
        // RoleManager looks roles up by the normalized (upper-case) name.
        NormalizedName = name.ToUpperInvariant(),
        ConcurrencyStamp = id.ToString()
    };
}
