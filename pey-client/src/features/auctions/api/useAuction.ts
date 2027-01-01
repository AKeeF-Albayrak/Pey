import { useQuery } from '@tanstack/react-query'
import { getSampleAuction, isSampleId } from '../../../sample/sampleData'
import { api } from '../../../shared/api/client'
import type { AuctionDetail } from './types'

export function useAuction(id: string) {
  return useQuery({
    // Starts with 'auctions' like the list. Later, invalidating ['auctions'] after a bid or an edit
    // refreshes the lists and the detail pages together.
    queryKey: ['auctions', id],
    queryFn: async () => {
      // TODO: remove with src/sample. The search and bid pages link to these auctions.
      if (isSampleId(id)) {
        return getSampleAuction(id)
      }

      const response = await api.get<AuctionDetail>(`/auctions/${id}`)
      return response.data
    },
  })
}
