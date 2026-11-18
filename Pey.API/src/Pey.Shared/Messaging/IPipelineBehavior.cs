namespace Pey.Shared.Messaging;

// Invokes the next step in the chain (another behavior, or finally the handler itself).
public delegate Task<TResponse> RequestHandlerDelegate<TResponse>();

// A step wrapped around the handler: logging, validation, transactions, etc.
public interface IPipelineBehavior<in TRequest, TResponse>
    where TRequest : notnull
{
    Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken);
}
