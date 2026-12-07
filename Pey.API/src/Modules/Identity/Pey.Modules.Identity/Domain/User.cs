using Microsoft.AspNetCore.Identity;

namespace Pey.Modules.Identity.Domain;

// Email, PasswordHash, EmailConfirmed etc. come from IdentityUser; only Pey-specific fields live here.
internal sealed class User : IdentityUser<Guid>
{
    public User(string email, string fullName, DateTimeOffset createdAt)
    {
        Id = Guid.CreateVersion7();

        // Users sign in with their email, so the user name is the email too.
        UserName = email;
        Email = email;
        FullName = fullName;
        CreatedAt = createdAt;
    }

    public string FullName { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }

    // The setter stays private: profile changes go through methods, so rules added later
    // (e.g. trimming, a change history) live in one place.
    public void UpdateProfile(string fullName)
    {
        FullName = fullName.Trim();
    }
}
