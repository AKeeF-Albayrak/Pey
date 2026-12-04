using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Pey.Modules.Identity.Domain;

namespace Pey.Modules.Identity.Infrastructure;

internal sealed class UsersDbContext(DbContextOptions<UsersDbContext> options)
    : IdentityDbContext<User, IdentityRole<Guid>, Guid>(options)
{
    public const string Schema = "identity";

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Defines all ASP.NET Identity tables (AspNetUsers, AspNetRoles, ...). Must run first,
        // so the settings below can adjust what it defined.
        base.OnModelCreating(modelBuilder);

        modelBuilder.HasDefaultSchema(Schema);

        modelBuilder.Entity<User>(user =>
        {
            // The Id is generated in the User ctor, so EF must not try to generate it.
            user.Property(u => u.Id).ValueGeneratedNever();

            user.Property(u => u.FullName).HasMaxLength(100).IsRequired();
        });
    }
}
