import { QueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../../stores/authStore'
import { shouldRetry } from './errors'

// Holds the cache. Created once, outside any component: inside one, every render would create a
// new, empty cache and all data would be fetched again.
export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: shouldRetry } },
})

// A different user (or none) must never see the previous one's cached data. A token refresh keeps
// the same userId, so it doesn't clear anything.
useAuthStore.subscribe((state, previous) => {
  if (state.session?.userId !== previous.session?.userId) {
    void queryClient.resetQueries()
  }
})
