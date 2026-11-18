using Pey.Shared.Results;

namespace Pey.Shared.Messaging;

// Common base for all messages; TResponse lets Send know its return type at compile time.
public interface IRequest<TResponse>;

// Command: changes something in the system (CreateAuction, PlaceBid).
public interface ICommand : IRequest<Result>;
public interface ICommand<TResponse> : IRequest<Result<TResponse>>;

// Query: only reads, never changes anything (GetAuctionById).
public interface IQuery<TResponse> : IRequest<Result<TResponse>>;
