import { queryClient } from '../../../shared/api/queryClient'

// After a change every list and detail page in the cache may be out of date. What is on the screen
// is loaded again now, the rest when it is opened.
export function refreshAuctions() {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['auctions'] }),
    queryClient.invalidateQueries({ queryKey: ['my-auctions'] }),
    queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
  ])
}
