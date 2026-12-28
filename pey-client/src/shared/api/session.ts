import axios from 'axios'
import { useAuthStore } from '../../stores/authStore'
import type { Session } from '../../stores/authStore'

export type TokenPair = { accessToken: string; refreshToken: string }

const LOCK_NAME = 'pey-auth'
const REFRESH_EARLY = 30_000 // So a token can't expire while the request is on its way.

export function startSession(tokens: TokenPair) {
  const claims = readClaims(tokens.accessToken)

  const session: Session = {
    ...tokens,
    userId: claims.sub,
    // Lifetime + our own clock instead of the token's "exp": still right if this computer's clock is wrong.
    expiresAt: Date.now() + (claims.exp - claims.iat) * 1000,
  }

  useAuthStore.setState({ session })
  return session
}

// Called before every request (see client.ts). Renews the token first if it is about to expire.
export async function getAccessToken() {
  const { session } = useAuthStore.getState()

  if (!session) {
    return null
  }

  return isFresh(session) ? session.accessToken : refreshAccessToken()
}

// A refresh token works once. If two requests or two tabs sent the same one, the API would take the
// second for a stolen token and end the session. The lock is shared by all tabs of this site, so
// only one of them refreshes and the others wait for it.
// force: get a new token even if the current one is still valid. Needed when the user's roles
// change, because the roles are written inside the token.
export function refreshAccessToken({ force = false } = {}) {
  return navigator.locks.request(LOCK_NAME, async () => {
    // Another tab may have refreshed (or logged out) while we waited: look again before asking.
    await useAuthStore.persist.rehydrate()
    const { session } = useAuthStore.getState()

    if (!session) {
      return null
    }

    if (!force && isFresh(session)) {
      return session.accessToken
    }

    try {
      // Plain axios, not our "api": that one calls getAccessToken first and would wait for this
      // same lock forever. The timeout keeps a dead connection from blocking every tab.
      const response = await axios.post<TokenPair>(
        '/api/auth/refresh',
        { refreshToken: session.refreshToken },
        { timeout: 10_000 },
      )
      return startSession(response.data).accessToken
    } catch (error) {
      // 401: the session is really over (expired or revoked), so continue as a visitor.
      // Anything else, like a lost connection, may pass: keep the session and let the request fail.
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        useAuthStore.setState({ session: null })
        return null
      }
      throw error
    }
  })
}

// Same lock: otherwise a refresh that is still running could save a new session right after logout.
export function logout() {
  return navigator.locks.request(LOCK_NAME, async () => {
    await useAuthStore.persist.rehydrate()
    const { session } = useAuthStore.getState()

    if (!session) {
      return
    }

    try {
      await axios.post('/api/auth/logout', { refreshToken: session.refreshToken }, { timeout: 10_000 })
    } catch {
      // Offline or API down: still log out on this device. The token expires by itself in 7 days.
    }

    useAuthStore.setState({ session: null })
  })
}

function isFresh(session: Session) {
  return Date.now() < session.expiresAt - REFRESH_EARLY
}

// A JWT is header.payload.signature; the payload is Base64Url-encoded JSON, readable by anyone.
// Reading it is fine for the screen, but never proof of anything: only the API checks the signature.
function readClaims(accessToken: string): { sub: string; iat: number; exp: number } {
  const payload = accessToken.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
  return JSON.parse(atob(payload))
}
