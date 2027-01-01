import { formatDateTime, formatRemaining } from '../../../shared/lib/format'
import { useNow } from '../../../shared/lib/useNow'
import type { AuctionListItem } from '../api/types'

const ONE_HOUR = 60 * 60 * 1000

// Which time matters for this auction, ready to print. Used by the cards, the bid panel and the
// tables, so all of them agree. Pick<...> asks only for the fields it needs, so any auction type fits.
export function useTimeInfo({ status, startsAt, endsAt }: Pick<AuctionListItem, 'status' | 'startsAt' | 'endsAt'>) {
  // Calculated on every render from the clock, so there is no "remaining" state to keep in sync.
  const now = useNow()
  const untilStart = new Date(startsAt).getTime() - now
  const remaining = new Date(endsAt).getTime() - now

  switch (status) {
    case 'Active':
      return {
        label: 'Kalan süre',
        text: formatRemaining(remaining),
        remaining,
        isEndingSoon: remaining > 0 && remaining < ONE_HOUR,
      }
    case 'Scheduled':
    case 'Draft':
      return {
        ...(status === 'Scheduled' && untilStart > 0
          ? { label: 'Başlangıca', text: formatRemaining(untilStart) }
          : { label: 'Başlangıç', text: formatDateTime(startsAt) }),
        remaining,
        isEndingSoon: false,
      }
    default:
      return { label: 'Bitiş', text: formatDateTime(endsAt), remaining, isEndingSoon: false }
  }
}
