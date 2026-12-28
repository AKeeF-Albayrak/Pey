import type { AuctionStatus } from '../api/types'
import { statusLabels } from '../auctionStatus'

const colors: Record<AuctionStatus, string> = {
  Draft: 'bg-slate-600 text-slate-100',
  Scheduled: 'bg-sky-900 text-sky-200',
  Active: 'bg-green-900 text-green-300',
  Ended: 'bg-slate-600 text-slate-100',
  Sold: 'bg-green-900 text-green-300',
  Unsold: 'bg-slate-600 text-slate-100',
  Cancelled: 'bg-red-900 text-red-200',
}

export function StatusBadge({ status }: { status: AuctionStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${colors[status]}`}>{statusLabels[status]}</span>
  )
}
