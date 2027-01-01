import type { AuctionDetail, AuctionStatus } from '../auctions/api/types'
import type { MyPosition } from './api/types'

const TWO_MINUTES = 2 * 60 * 1000

export type PanelState =
  | 'draft'
  | 'notStarted'
  | 'visitor'
  | 'owner'
  | 'open' // Can bid, hasn't yet.
  | 'leading'
  | 'outbid'
  | 'lastMinutes' // A bid now makes the auction longer (FR-24).
  | 'closing' // The time is up, but the API hasn't announced the result yet.
  | 'won'
  | 'lost'
  | 'over' // Finished, for everyone who didn't bid.
  | 'unsold'
  | 'cancelled'

type Situation = {
  status: AuctionStatus
  isLoggedIn: boolean
  isOwner: boolean
  position: MyPosition
  remaining: number // Milliseconds until the end.
}

// One function with all the rules, so there is always exactly one state. The order matters: the
// first rule that fits wins.
export function getPanelState({ status, isLoggedIn, isOwner, position, remaining }: Situation): PanelState {
  switch (status) {
    case 'Draft':
      return 'draft'
    case 'Scheduled':
      return 'notStarted'
    case 'Cancelled':
      return 'cancelled'
    case 'Unsold':
      return 'unsold'
    case 'Ended':
    case 'Sold':
      if (!isLoggedIn || isOwner || position === 'none') {
        return 'over'
      }
      return position === 'leading' ? 'won' : 'lost'
    case 'Active':
      if (remaining <= 0) {
        return 'closing'
      }
      if (!isLoggedIn) {
        return 'visitor'
      }
      if (isOwner) {
        return 'owner'
      }
      if (position === 'leading') {
        return 'leading'
      }
      if (remaining < TWO_MINUTES) {
        return 'lastMinutes'
      }
      return position === 'outbid' ? 'outbid' : 'open'
  }
}

type PanelNotice = { tone: 'neutral' | 'success' | 'warning'; text: string }

// undefined = nothing to say; the form or the button is enough.
export const panelNotices: Record<PanelState, PanelNotice | undefined> = {
  draft: { tone: 'neutral', text: 'Bu ilan taslak, yalnızca sen görüyorsun.' },
  notStarted: { tone: 'neutral', text: 'Yakında başlayacak.' },
  visitor: undefined,
  owner: { tone: 'neutral', text: 'Bu ilan sana ait. Kendi ilanına teklif veremezsin.' },
  open: undefined,
  leading: { tone: 'success', text: 'En yüksek teklif sende.' },
  outbid: { tone: 'warning', text: 'Teklifin geçildi! Yeni teklif verebilirsin.' },
  lastMinutes: { tone: 'warning', text: 'Son 2 dakika! Teklif gelirse süre 2 dakika uzar.' },
  closing: { tone: 'neutral', text: 'Süre doldu, sonuç belirleniyor.' },
  won: { tone: 'success', text: 'Tebrikler, açık artırmayı kazandın!' },
  lost: { tone: 'neutral', text: 'Açık artırma sona erdi, en yüksek teklif başka bir kullanıcıya ait.' },
  over: { tone: 'neutral', text: 'Bu açık artırma sona erdi.' },
  unsold: { tone: 'neutral', text: 'Bu açık artırma teklif gelmeden bitti.' },
  cancelled: { tone: 'neutral', text: 'Bu açık artırma iptal edildi.' },
}

// The first bid may equal the starting price; every later one must be at least one step higher.
export function getMinimumBid(auction: AuctionDetail) {
  return auction.bidCount === 0 ? auction.startingPrice : auction.currentPrice + auction.minIncrement
}
