namespace Pey.Shared.Results;

// The kind of error; used when mapping to an HTTP status code (see ResultExtensions.ToProblem).
public enum ErrorType
{
    Failure,
    Validation,
    NotFound,
    Conflict,
    Unauthorized,
    Forbidden
}
