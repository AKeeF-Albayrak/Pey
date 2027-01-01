import { useQuery } from '@tanstack/react-query'
import { getSampleBids, isSampleId } from '../../../sample/sampleData'
import type { AuctionBids } from './types'

export function useAuctionBids(auctionId: string) {
  return useQuery({
    queryKey: ['auctions', auctionId, 'bids'],
    // TODO (phase 2): GET /auctions/{id}/bids. Until then a real auction has no bids to show.
    queryFn: async (): Promise<AuctionBids> =>
      isSampleId(auctionId) ? getSampleBids(auctionId) : { bids: [], myPosition: 'none' },
  })
}
