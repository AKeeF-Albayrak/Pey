import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router/dom'
import './index.css'
import { router } from './app/router'
import { shouldRetry } from './shared/api/errors'

// Holds the cache. Created once, outside any component: inside one, every render would create a
// new, empty cache and all data would be fetched again.
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: shouldRetry } },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Makes the cache available to every component below; without it useQuery throws. */}
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
