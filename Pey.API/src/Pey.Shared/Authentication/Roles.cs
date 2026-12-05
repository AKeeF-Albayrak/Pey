namespace Pey.Shared.Authentication;

// Role names as stored in the database and written into the "role" claim of the JWT.
// In Shared so every module can use them without referencing the Identity module.
public static class Roles
{
    public const string Buyer = "Buyer";
    public const string Seller = "Seller";
    public const string Admin = "Admin";
}
