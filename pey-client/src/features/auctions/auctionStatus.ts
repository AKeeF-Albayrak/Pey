import type { AuctionStatus } from './api/types'

// Record<AuctionStatus, ...> makes TypeScript check that no status is missing from this list.
export const statusLabels: Record<AuctionStatus, string> = {
  Draft: 'Taslak',
  Scheduled: 'Yakında',
  Active: 'Aktif',
  Ended: 'Bitti',
  Sold: 'Satıldı',
  Unsold: 'Satılmadı',
  Cancelled: 'İptal',
}

// Object.keys only promises "some strings"; we know they are the statuses, in the order above.
export const allStatuses = Object.keys(statusLabels) as AuctionStatus[]

export function isOver(status: AuctionStatus) {
  return ['Ended', 'Sold', 'Unsold', 'Cancelled'].includes(status)
}

// Same rule as Auction.Update in the API.
export function canEdit(status: AuctionStatus) {
  return status === 'Draft' || status === 'Scheduled'
}
