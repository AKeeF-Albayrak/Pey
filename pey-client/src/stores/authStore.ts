import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Session = {
  userId: string
  accessToken: string // Sent with every request; valid for 15 minutes.
  refreshToken: string // Exchanged for a new pair when the access token expires; works only once.
  expiresAt: number // When the access token expires, in this computer's own time (milliseconds).
}

type AuthState = { session: Session | null } // null = visitor

const STORAGE_KEY = 'pey-auth'

// persist copies the state to localStorage, so a refresh or a new tab stays logged in.
// The price: any script running on the page could read the tokens (XSS). That is why user text is
// never rendered as HTML. An httpOnly cookie, which scripts can't read, would be safer still.
export const useAuthStore = create<AuthState>()(
  persist((): AuthState => ({ session: null }), { name: STORAGE_KEY }),
)

// The browser fires "storage" when ANOTHER tab changes localStorage. Reading it again makes
// logging in or out in one tab apply to all of them.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) {
    void useAuthStore.persist.rehydrate()
  }
})
