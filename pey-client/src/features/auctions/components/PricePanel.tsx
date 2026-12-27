import type { ReactNode } from 'react'
import { formatDateTime, formatPrice, formatRemaining } from '../../../shared/lib/format'
import type { AuctionDetail } from '../api/types'
import { useTimeLeft } from '../hooks/useTimeLeft'

// Information only for now. The bid form goes here once the bidding API exists (phase 2).
export function PricePanel({ auction }: { auction: AuctionDetail }) {
  const isOver = ['Ended', 'Sold', 'Unsold', 'Cancelled'].includes(auction.status)

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 p-6">
      <p className="text-sm text-slate-400">{isOver ? 'Son fiyat' : 'Güncel fiyat'}</p>
      <p className="text-3xl font-bold text-cyan-400">{formatPrice(auction.currentPrice)}</p>

      <div className="my-5 rounded-lg bg-slate-900 p-4">
        <TimeInfo auction={auction} />
      </div>

      {/* dl/dt/dd: a list of name-value pairs, so screen readers read each pair together. */}
      <dl className="space-y-3 text-sm">
        <Row label="Teklif sayısı">{auction.bidCount}</Row>
        <Row label="Başlangıç fiyatı">{formatPrice(auction.startingPrice)}</Row>
        <Row label="Minimum artış">{formatPrice(auction.minIncrement)}</Row>
        {auction.buyNowPrice !== null && <Row label="Hemen al fiyatı">{formatPrice(auction.buyNowPrice)}</Row>}
        <Row label="Başlangıç">{formatDateTime(auction.startsAt)}</Row>
        <Row label="Bitiş">{formatDateTime(auction.endsAt)}</Row>
      </dl>
    </div>
  )
}

// A separate component because it renders again every second; the rest of the panel doesn't have to.
function TimeInfo({ auction }: { auction: AuctionDetail }) {
  const { remaining, isEndingSoon } = useTimeLeft(auction)

  switch (auction.status) {
    case 'Active':
      return (
        <>
          <p className="text-sm text-slate-400">Kalan süre</p>
          <p className={`text-2xl font-semibold tabular-nums ${isEndingSoon ? 'text-orange-400' : ''}`}>
            {formatRemaining(remaining)}
          </p>
        </>
      )
    case 'Scheduled':
      return <p>Henüz başlamadı. Başlangıç: {formatDateTime(auction.startsAt)}</p>
    case 'Draft':
      return <p>Bu ilan taslak, yalnızca sen görüyorsun.</p>
    case 'Cancelled':
      return <p>Bu açık artırma iptal edildi.</p>
    case 'Sold':
      return <p>Bu ürün satıldı.</p>
    case 'Unsold':
      return <p>Bu açık artırma teklif gelmeden bitti.</p>
    case 'Ended':
      return <p>Bu açık artırma bitti.</p>
  }
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate-400">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  )
}
