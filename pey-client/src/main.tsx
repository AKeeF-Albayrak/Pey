import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router/dom'
import './index.css'
import { router } from './app/router'
import { queryClient } from './shared/api/queryClient'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Makes the cache available to every component below; without it useQuery throws. */}
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
