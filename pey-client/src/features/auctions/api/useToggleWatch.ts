import { useMutation } from '@tanstack/react-query'
import { isSampleId, watchSampleAuction } from '../../../sample/sampleData'
import { api } from '../../../shared/api/client'
import { queryClient } from '../../../shared/api/queryClient'

export function useToggleWatch(auctionId: string) {
  return useMutation({
    // The wanted end state is passed in instead of "flip it": if this page is out of date (watched
    // in another tab), the click still does what the button says.
    mutationFn: async (shouldWatch: boolean) => {
      // TODO: remove with src/sample.
      if (isSampleId(auctionId)) {
        return watchSampleAuction(auctionId, shouldWatch)
      }

      const url = `/auctions/${auctionId}/watch`
      await (shouldWatch ? api.post(url) : api.delete(url))
    },
    // Only what shows the watch state: this auction and the watchlist, not every list.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['auctions', auctionId] }),
        queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
      ]),
  })
}
