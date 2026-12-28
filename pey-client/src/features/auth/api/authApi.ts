import { api } from '../../../shared/api/client'
import { queryClient } from '../../../shared/api/queryClient'
import { refreshAccessToken, startSession } from '../../../shared/api/session'
import type { TokenPair } from '../../../shared/api/session'
import type { LoginForm, RegisterForm, ResendForm } from '../schemas'

// Plain functions, not useQuery: these run once, when a form is sent, and there is nothing to cache.

export async function login(form: LoginForm) {
  const response = await api.post<TokenPair>('/auth/login', form)
  startSession(response.data)
}

// Doesn't log in: the API gives the same answer for a new and an already registered email.
export async function register(form: RegisterForm) {
  await api.post('/auth/register', form)
}

export async function resendConfirmation(form: ResendForm) {
  await api.post('/auth/resend-confirmation', form)
}

export async function becomeSeller() {
  await api.post('/me/seller')
  // The current token was made before the change and still says "Buyer" only; without a new one
  // the API would refuse the first auction with 403.
  await refreshAccessToken({ force: true })
  await queryClient.invalidateQueries({ queryKey: ['me'] })
}
