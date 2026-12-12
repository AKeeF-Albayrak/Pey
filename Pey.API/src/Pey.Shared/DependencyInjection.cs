using System.Globalization;
using System.Reflection;
using System.Text.Json.Serialization;
using FluentValidation;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Pey.Shared.Authentication;
using Pey.Shared.Behaviors;
using Pey.Shared.Email;
using Pey.Shared.Endpoints;
using Pey.Shared.Exceptions;
using Pey.Shared.Messaging;

namespace Pey.Shared;

public static class DependencyInjection
{
    // Infrastructure shared by all modules; called once from Program.cs.
    public static IServiceCollection AddShared(this IServiceCollection services)
    {
        // FluentValidation ships Turkish translations of its default messages. Rules without
        // their own WithMessage now answer in Turkish instead of English.
        // Global and static: set once at startup, before any validator runs.
        ValidatorOptions.Global.LanguageManager.Culture = new CultureInfo("tr");

        // Enums go out as their names ("Draft") instead of numbers (0). A number means nothing to
        // the frontend and would silently change meaning if the enum members were reordered.
        // Also accepts names in request bodies.
        services.ConfigureHttpJsonOptions(options =>
            options.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));

        services.AddScoped<ISender, Sender>();

        // Registration order = execution order: Logging is outermost, Validation runs inside it.
        services.AddScoped(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));
        services.AddScoped(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));

        services.AddProblemDetails(options =>
        {
            options.CustomizeProblemDetails = context =>
            {
                context.ProblemDetails.Instance = $"{context.HttpContext.Request.Method} {context.HttpContext.Request.Path}";
            };
        });
        services.AddExceptionHandler<GlobalExceptionHandler>();

        // TimeProvider instead of DateTime.UtcNow so tests can control the clock.
        services.AddSingleton(TimeProvider.System);

        services.AddHttpContextAccessor();
        services.AddScoped<IUserContext, UserContext>();

        // ValidateOnStart: a missing SMTP setting stops the app at startup, not at the first email.
        services.AddOptions<EmailOptions>()
            .BindConfiguration(EmailOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();
        services.AddSingleton<IEmailSender, SmtpEmailSender>();

        return services;
    }

    // Registers the handlers, validators and endpoints in a module's assembly.
    // Each module's AddXModule method calls this.
    public static IServiceCollection AddModule(this IServiceCollection services, Assembly assembly)
    {
        services.AddRequestHandlers(assembly);
        services.AddValidatorsFromAssembly(assembly, includeInternalTypes: true);
        services.AddEndpoints(assembly);

        return services;
    }

    private static void AddRequestHandlers(this IServiceCollection services, Assembly assembly)
    {
        var handlers = assembly.DefinedTypes
            .Where(t => t is { IsAbstract: false, IsInterface: false })
            .SelectMany(t => t.ImplementedInterfaces
                .Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == typeof(IRequestHandler<,>))
                .Select(i => (Service: i, Implementation: t.AsType())));

        foreach (var (service, implementation) in handlers)
        {
            services.AddScoped(service, implementation);
        }
    }

    private static void AddEndpoints(this IServiceCollection services, Assembly assembly)
    {
        var endpoints = assembly.DefinedTypes
            .Where(t => t is { IsAbstract: false, IsInterface: false } && t.IsAssignableTo(typeof(IEndpoint)))
            .Select(t => ServiceDescriptor.Transient(typeof(IEndpoint), t));

        services.TryAddEnumerable(endpoints);
    }
}
