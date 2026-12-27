import { isAxiosError } from 'axios'

export function isNotFound(error: unknown) {
  return isAxiosError(error) && error.response?.status === 404
}

// Decides whether TanStack Query tries a failed request again.
// 4xx means the request itself is wrong (no such auction, bad filter): asking again gives the same
// answer and only makes the visitor wait. A network problem or a 5xx may pass, so try 3 more times.
export function shouldRetry(failureCount: number, error: unknown) {
  const status = isAxiosError(error) ? error.response?.status : undefined
  const isClientError = status !== undefined && status >= 400 && status < 500

  return !isClientError && failureCount < 3
}

// The API's error format (ProblemDetails). "errors" is filled only for validation errors:
// { "Email": ["Geçerli bir e-posta adresi girin."] }
type ApiProblem = {
  detail?: string
  errors?: Record<string, string[]>
}

// Only for 4xx: those messages are written for the user. A 5xx or a lost connection has none.
export function getProblem(error: unknown): ApiProblem | undefined {
  if (!isAxiosError<ApiProblem>(error) || !error.response || error.response.status >= 500) {
    return undefined
  }

  return error.response.data
}
