import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../../../shared/api/client'
import type { PagedResponse } from '../../../shared/api/types'
import type { AuctionListItem, AuctionStatus } from './types'

const PAGE_SIZE = 12

// The logged-in user's own auctions, drafts included. We don't say whose: the API reads it from the
// token. The cache is emptied when another user logs in (see queryClient.ts), so the key needs no
// user id either.
export function useMyAuctions(page: number, status: AuctionStatus | undefined) {
  return useQuery({
    queryKey: ['my-auctions', { page, status }],
    queryFn: async () => {
      const response = await api.get<PagedResponse<AuctionListItem>>('/me/auctions', {
        params: { page, pageSize: PAGE_SIZE, status },
      })
      return response.data
    },
    placeholderData: keepPreviousData,
  })
}
