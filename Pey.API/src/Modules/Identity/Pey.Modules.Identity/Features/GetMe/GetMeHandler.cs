using Microsoft.EntityFrameworkCore;
using Pey.Modules.Identity.Domain;
using Pey.Modules.Identity.Infrastructure;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.GetMe;

internal sealed class GetMeHandler(UsersDbContext dbContext) : IQueryHandler<GetMeQuery, MeResponse>
{
    public async Task<Result<MeResponse>> Handle(GetMeQuery query, CancellationToken cancellationToken)
    {
        // Select only the needed columns; PasswordHash and the rest never leave the database.
        var user = await dbContext.Users
            .Where(u => u.Id == query.UserId)
            .Select(u => new { u.Id, u.Email, u.EmailConfirmed, u.FullName, u.CreatedAt })
            .FirstOrDefaultAsync(cancellationToken);

        // The token is valid for up to 15 minutes, so the user may have been deleted since.
        if (user is null)
        {
            return UserErrors.NotFound;
        }

        // Read from the database, not the token, so a role change shows up immediately here.
        var roles = await (
                from userRole in dbContext.UserRoles
                join role in dbContext.Roles on userRole.RoleId equals role.Id
                where userRole.UserId == query.UserId
                select role.Name!)
            .ToListAsync(cancellationToken);

        return new MeResponse(user.Id, user.Email!, user.EmailConfirmed, user.FullName, roles, user.CreatedAt);
    }
}
