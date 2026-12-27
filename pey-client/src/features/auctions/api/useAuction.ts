import { useQuery } from '@tanstack/react-query'
import { api } from '../../../shared/api/client'
import type { AuctionDetail } from './types'

export function useAuction(id: string) {
  return useQuery({
    // Starts with 'auctions' like the list. Later, invalidating ['auctions'] after a bid or an edit
    // refreshes the lists and the detail pages together.
    queryKey: ['auctions', id],
    queryFn: async () => {
      const response = await api.get<AuctionDetail>(`/auctions/${id}`)
      return response.data
    },
  })
}
