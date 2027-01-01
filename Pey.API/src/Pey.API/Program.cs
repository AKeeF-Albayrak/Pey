using Pey.Modules.Auctions;
using Pey.Modules.Bidding;
using Pey.Modules.Identity;
using Pey.Modules.Notifications;
using Pey.Modules.Payments;
using Pey.Shared;
using Pey.Shared.Endpoints;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();

builder.Services.AddOpenApi();
builder.Services.AddShared();

builder
    .AddIdentityModule()
    .AddAuctionsModule()
    .AddBiddingModule()
    .AddPaymentsModule()
    .AddNotificationsModule();

var app = builder.Build();

// Must be first in the pipeline so it catches exceptions from every later step.
app.UseExceptionHandler();
app.UseStatusCodePages();

app.MapDefaultEndpoints();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    // In production, migrations should be applied deliberately, not on every startup.
    await app.ApplyIdentityMigrationsAsync();
    await app.ApplyAuctionsMigrationsAsync();
    await app.EnsureAuctionImageBucketAsync();
}

app.UseHttpsRedirection();

// Order matters: first find out who the user is, then check what they may do.
app.UseAuthentication();
app.UseAuthorization();

app.MapEndpoints();

app.Run();
