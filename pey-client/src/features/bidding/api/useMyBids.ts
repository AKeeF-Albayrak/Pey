import { useQuery } from '@tanstack/react-query'
import { getSampleMyBids } from '../../../sample/sampleData'

export function useMyBids() {
  return useQuery({
    queryKey: ['my-bids'],
    queryFn: async () => getSampleMyBids(), // TODO (phase 2): GET /me/bids
  })
}
