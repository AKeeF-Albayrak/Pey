import { Link } from 'react-router'
import { formatDateTime, formatPrice, formatRemaining } from '../../../shared/lib/format'
import type { AuctionListItem } from '../api/types'
import { isOver } from '../auctionStatus'
import { useTimeLeft } from '../hooks/useTimeLeft'
import { StatusBadge } from './StatusBadge'

export function AuctionCard({ auction }: { auction: AuctionListItem }) {
  const { isEndingSoon } = useTimeLeft(auction)

  return (
    // relative: the link in the title stretches over this box (see below).
    <article className="relative flex flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-800 focus-within:border-cyan-400 hover:border-slate-500">
      {/* Placeholder until photos arrive (part E); the same size, so the layout won't move. */}
      <div className="flex aspect-video items-start gap-2 bg-slate-700 p-3">
        <StatusBadge status={auction.status} />
        {isEndingSoon && (
          <span className="rounded-full bg-orange-950 px-2.5 py-1 text-xs font-medium text-orange-400">
            Süresi azalıyor
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex justify-between text-sm text-slate-400">
          <span>{auction.categoryName}</span>
          <span>{auction.bidCount} teklif</span>
        </div>

        <h2 className="mt-2 line-clamp-2 font-semibold wrap-break-word">
          {/* The invisible ::after covers the whole card, so a click anywhere opens the auction,
              while screen readers hear a short link with only the title in it. */}
          <Link to={`/auctions/${auction.id}`} className="outline-none after:absolute after:inset-0">
            {auction.title}
          </Link>
        </h2>

        {/* mt-auto pushes the prices to the bottom, so they line up even if a title is longer. */}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-sm text-slate-400">{isOver(auction.status) ? 'Son fiyat' : 'Güncel fiyat'}</p>
            <p className="text-xl font-bold text-cyan-400">{formatPrice(auction.currentPrice)}</p>
            {/* Not "buyNowPrice && ...": for the number 0 that would print a 0 on the page. */}
            {auction.buyNowPrice !== null && (
              <p className="text-sm text-slate-400">Hemen al: {formatPrice(auction.buyNowPrice)}</p>
            )}
          </div>

          <TimeInfo auction={auction} />
        </div>
      </div>
    </article>
  )
}

// Only an active auction is counting down. Before that the start matters, afterwards the end.
function TimeInfo({ auction }: { auction: AuctionListItem }) {
  const { remaining, isEndingSoon } = useTimeLeft(auction)

  if (auction.status === 'Active') {
    return (
      <div className="text-right">
        <p className="text-sm text-slate-400">Kalan süre</p>
        {/* tabular-nums: all digits are equally wide, so the text doesn't shake every second. */}
        <p className={`font-medium tabular-nums ${isEndingSoon ? 'text-orange-400' : ''}`}>
          {formatRemaining(remaining)}
        </p>
      </div>
    )
  }

  const hasEnded = isOver(auction.status)

  return (
    <div className="text-right">
      <p className="text-sm text-slate-400">{hasEnded ? 'Bitiş' : 'Başlangıç'}</p>
      <p className="text-sm font-medium">{formatDateTime(hasEnded ? auction.endsAt : auction.startsAt)}</p>
    </div>
  )
}
