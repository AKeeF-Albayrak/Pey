using Microsoft.EntityFrameworkCore;
using Pey.Modules.Identity.Domain;
using Pey.Modules.Identity.Infrastructure;
using Pey.Shared.Messaging;
using Pey.Shared.Results;

namespace Pey.Modules.Identity.Features.UpdateProfile;

internal sealed class UpdateProfileHandler(UsersDbContext dbContext) : ICommandHandler<UpdateProfileCommand>
{
    public async Task<Result> Handle(UpdateProfileCommand command, CancellationToken cancellationToken)
    {
        // Load, change through the domain method, save: EF tracks the entity and
        // writes only the changed column.
        var user = await dbContext.Users.SingleOrDefaultAsync(u => u.Id == command.UserId, cancellationToken);

        if (user is null)
        {
            return UserErrors.NotFound;
        }

        user.UpdateProfile(command.FullName);

        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success();
    }
}
