import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../../../shared/api/client'
import type { PagedResponse } from '../../../shared/api/types'
import type { AuctionListItem } from './types'

const PAGE_SIZE = 12

export function useWatchlist(page: number) {
  return useQuery({
    queryKey: ['watchlist', { page }],
    queryFn: async () => {
      const response = await api.get<PagedResponse<AuctionListItem>>('/me/watchlist', {
        params: { page, pageSize: PAGE_SIZE },
      })
      return response.data
    },
    placeholderData: keepPreviousData,
  })
}
