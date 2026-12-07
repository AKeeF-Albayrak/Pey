using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace Pey.Shared.Exceptions;

// Catches all unexpected exceptions, logs them and returns a 500 ProblemDetails.
// The exception message is never sent to the client; use the traceId to find details in the Aspire Dashboard.
internal sealed class GlobalExceptionHandler(
    IProblemDetailsService problemDetailsService,
    ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        // The client's fault, not ours (e.g. malformed JSON body): keep its status code (400)
        // instead of reporting a server error. Logged as a warning, since there's no bug to fix.
        if (exception is BadHttpRequestException badRequest)
        {
            logger.LogWarning(exception, "Bad request");

            return await WriteAsync(httpContext, exception, badRequest.StatusCode, "İstek okunamadı. Gönderilen veriyi kontrol edin.");
        }

        logger.LogError(exception, "Unhandled exception");

        return await WriteAsync(httpContext, exception, StatusCodes.Status500InternalServerError, "Beklenmeyen bir hata oluştu.");
    }

    private ValueTask<bool> WriteAsync(HttpContext httpContext, Exception exception, int statusCode, string title)
    {
        httpContext.Response.StatusCode = statusCode;

        return problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            Exception = exception,
            ProblemDetails = new ProblemDetails
            {
                Status = statusCode,
                Title = title
            }
        });
    }
}
