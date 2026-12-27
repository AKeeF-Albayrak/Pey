import { useNow } from '../../../shared/lib/useNow'
import type { AuctionListItem } from '../api/types'

const ONE_HOUR = 60 * 60 * 1000

// Used by the card and the detail page, so both agree on what "ending soon" means.
// Pick<...> asks only for the two fields it needs, so any auction type can be passed in.
export function useTimeLeft({ status, endsAt }: Pick<AuctionListItem, 'status' | 'endsAt'>) {
  // Calculated on every render from the clock, so there is no "remaining" state to keep in sync.
  const remaining = new Date(endsAt).getTime() - useNow()

  return {
    remaining,
    isEndingSoon: status === 'Active' && remaining > 0 && remaining < ONE_HOUR,
  }
}
