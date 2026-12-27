import { useQuery } from '@tanstack/react-query'
import { api } from '../../../shared/api/client'

// A query and not a form action, because it starts by itself when the page opens. Confirming twice
// is harmless in the API, so a retry or a page refresh is fine.
export function useConfirmEmail(userId: string | null, token: string | null) {
  return useQuery({
    queryKey: ['confirm-email', userId, token],
    queryFn: async () => {
      await api.get('/auth/confirm-email', { params: { userId, token } })
      return true // A query function must return something; undefined counts as an error.
    },
    enabled: userId !== null && token !== null,
    staleTime: Infinity,
  })
}
