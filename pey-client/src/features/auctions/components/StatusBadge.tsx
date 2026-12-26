import type { AuctionStatus } from '../api/types'

// Record<AuctionStatus, ...> makes TypeScript check that no status is missing from this list.
const badges: Record<AuctionStatus, { label: string; className: string }> = {
  Draft: { label: 'Taslak', className: 'bg-slate-600 text-slate-100' },
  Scheduled: { label: 'Yakında', className: 'bg-sky-900 text-sky-200' },
  Active: { label: 'Aktif', className: 'bg-green-900 text-green-300' },
  Ended: { label: 'Bitti', className: 'bg-slate-600 text-slate-100' },
  Sold: { label: 'Satıldı', className: 'bg-green-900 text-green-300' },
  Unsold: { label: 'Satılmadı', className: 'bg-slate-600 text-slate-100' },
  Cancelled: { label: 'İptal', className: 'bg-red-900 text-red-200' },
}

export function StatusBadge({ status }: { status: AuctionStatus }) {
  const { label, className } = badges[status]

  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${className}`}>{label}</span>
}
