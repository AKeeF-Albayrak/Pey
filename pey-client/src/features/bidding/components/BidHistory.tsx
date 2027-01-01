import { Badge } from '../../../shared/components/Badge'
import { formatPrice, formatTimeAgo } from '../../../shared/lib/format'
import type { AuctionDetail } from '../../auctions/api/types'
import { useAuctionBids } from '../api/useAuctionBids'

export function BidHistory({ auction }: { auction: AuctionDetail }) {
  const { data } = useAuctionBids(auction.id)
  const bids = data?.bids ?? []

  return (
    <section className="rounded-xl border border-line bg-panel p-6">
      <h2 className="mb-4 text-lg font-semibold">Teklif geçmişi ({auction.bidCount})</h2>

      {bids.length === 0 ? (
        <p className="text-slate-400">
          {auction.bidCount === 0 ? 'Henüz teklif yok.' : 'Teklif geçmişi yakında burada görünecek.'}
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-lg bg-page">
          {bids.map((bid, index) => (
            <li
              key={bid.id}
              className={`grid grid-cols-3 items-center gap-2 px-4 py-3 ${
                index === 0 ? 'rounded-t-lg bg-accent-soft font-semibold' : ''
              }`}
            >
              <span className="flex flex-wrap items-center gap-2">
                {index === 0 && <Badge tone="info">En yüksek</Badge>}
                {bid.bidderName}
              </span>
              <span className="text-center tabular-nums">{formatPrice(bid.amount)}</span>
              <span className="text-right text-sm text-slate-400">{formatTimeAgo(bid.placedAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
