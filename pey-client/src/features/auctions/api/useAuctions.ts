import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../../../shared/api/client'
import type { PagedResponse } from '../../../shared/api/types'
import type { AuctionListItem } from './types'

const PAGE_SIZE = 12 // Divides evenly into 1, 2 and 3 columns, so the last row is full.

export function useAuctions(page: number, categoryId: string | undefined) {
  return useQuery({
    // Everything that changes the result belongs in the key. Without page here, page 2 would find
    // page 1's data in the cache and show that.
    queryKey: ['auctions', { page, categoryId }],
    queryFn: async () => {
      const response = await api.get<PagedResponse<AuctionListItem>>('/auctions', {
        // axios builds the query string and leaves out values that are undefined.
        params: { page, pageSize: PAGE_SIZE, categoryId },
      })
      return response.data
    },
    // While the next page loads, keep showing the current one instead of an empty screen.
    placeholderData: keepPreviousData,
  })
}
