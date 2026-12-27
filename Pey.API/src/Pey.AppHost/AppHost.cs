var builder = DistributedApplication.CreateBuilder(args);

// All modules share one database; each module owns its own schema (identity, auctions, ...).
var postgres = builder.AddPostgres("postgres")
    .WithDataVolume()
    .WithLifetime(ContainerLifetime.Persistent);

var db = postgres.AddDatabase("pey");

var redis = builder.AddRedis("redis")
    .WithDataVolume()
    .WithLifetime(ContainerLifetime.Persistent);

var rabbitmq = builder.AddRabbitMQ("rabbitmq")
    .WithManagementPlugin()
    .WithDataVolume()
    .WithLifetime(ContainerLifetime.Persistent);

// Official MinIO images were removed from Docker Hub; using a drop-in community fork.
var minio = builder.AddMinioContainer("minio")
    .WithImage("pgsty/minio")
    .WithImageTag("RELEASE.2026-08-04T00-00-00Z")
    .WithDataVolume()
    .WithLifetime(ContainerLifetime.Persistent);

// Fake SMTP server for development: catches every email and shows it in a web UI
// (the "http" link in the dashboard), so nothing reaches a real inbox.
var mailpit = builder.AddContainer("mailpit", "axllent/mailpit", "v1.34.1")
    .WithHttpEndpoint(targetPort: 8025, name: "http")
    .WithEndpoint(targetPort: 1025, name: "smtp", scheme: "tcp");

var smtp = mailpit.GetEndpoint("smtp");

var api = builder.AddProject<Projects.Pey_API>("api")
    .WithReference(db)
    .WithReference(redis)
    .WithReference(rabbitmq)
    .WithReference(minio)
    // Host and port are only known once the container runs, so Aspire fills them in at startup.
    .WithEnvironment("Email__SmtpHost", smtp.Property(EndpointProperty.Host))
    .WithEnvironment("Email__SmtpPort", smtp.Property(EndpointProperty.Port))
    .WaitFor(db)
    .WaitFor(redis)
    .WaitFor(rabbitmq)
    .WaitFor(minio)
    .WaitFor(mailpit);

// Runs "npm run dev" for the frontend, installing its npm packages first if needed.
// The path is relative to this project's folder.
// Vite allows one dev server per project: if "npm run dev" is already open in a terminal, close it
// first, or this resource stops right after starting.
builder.AddViteApp("client", "../../../pey-client")
    // A fixed port, because the address must not change between runs: the link in the confirmation
    // email points here, and the browser keeps the login (localStorage) separately per address.
    .WithEndpoint("http", endpoint => endpoint.Port = 5173)
    .WaitFor(api);

builder.Build().Run();
