import { useQuery } from '@tanstack/react-query'
import { api } from '../../../shared/api/client'
// "import type" disappears when the code is compiled; the project settings require it for types.
import type { Category } from './types'

// A custom hook: components ask for "the categories" and don't know about URLs or axios.
export function useCategories() {
  return useQuery({
    // The name of this data in the cache. Every component that uses the same key shares one
    // request and one result.
    queryKey: ['categories'],
    // Runs when the cache has no fresh data. axios throws on 4xx/5xx, and TanStack Query turns
    // that into isError (after 3 retries), so no try/catch is needed here.
    queryFn: async () => {
      const response = await api.get<Category[]>('/categories')
      return response.data
    },
    // Categories almost never change, so don't ask again while the page stays open.
    // The default is 0: refetch whenever a component that uses this hook appears.
    staleTime: Infinity,
  })
}
