import { useMutation } from '@tanstack/react-query'
import { api } from '../../../shared/api/client'
import { refreshAuctions } from './refreshAuctions'

// Publishing and cancelling are the same call with a different last word.
export function useAuctionAction(id: string) {
  return useMutation({
    mutationFn: async (action: 'publish' | 'cancel') => {
      await api.post(`/auctions/${id}/${action}`)
    },
    // onSettled runs after a failure too: a 409 means the auction isn't in the state we show.
    // It returns a promise, which keeps the button busy until the new data is on the screen.
    onSettled: refreshAuctions,
  })
}
