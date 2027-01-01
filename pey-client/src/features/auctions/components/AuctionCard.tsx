import { Clock } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Badge } from '../../../shared/components/Badge'
import { Thumbnail } from '../../../shared/components/Thumbnail'
import { formatPrice } from '../../../shared/lib/format'
import type { AuctionListItem } from '../api/types'
import { getPriceLabel, isOver } from '../auctionStatus'
import { useTimeInfo } from '../hooks/useTimeInfo'
import { StatusBadge } from './StatusBadge'

type AuctionCardProps = {
  auction: AuctionListItem
  action?: ReactNode // A button on the photo, e.g. "Takipten çıkar" on the watchlist.
  dimWhenOver?: boolean
}

export function AuctionCard({ auction, action, dimWhenOver = false }: AuctionCardProps) {
  const time = useTimeInfo(auction)
  const isDimmed = dimWhenOver && isOver(auction.status)

  return (
    // relative: the link in the title stretches over this box (see below).
    <article className="relative flex flex-col overflow-hidden rounded-xl border border-line bg-panel focus-within:border-accent hover:border-slate-500">
      {/* A fixed shape, so the cards don't jump when the photos arrive. */}
      <div className={`relative aspect-4/3 ${isDimmed ? 'opacity-50 grayscale' : ''}`}>
        <Thumbnail url={auction.imageUrl} />
      </div>
      <div className="absolute top-3 left-3 flex gap-2">
        <StatusBadge status={auction.status} />
        {time.isEndingSoon && <Badge tone="warning">Süresi azalıyor</Badge>}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex justify-between gap-3 text-sm text-slate-400">
          <span>{auction.categoryName}</span>
          <span>{auction.bidCount} teklif</span>
        </div>

        <h2 className="mt-2 mb-3 line-clamp-2 font-semibold wrap-break-word">
          {/* The invisible ::after covers the whole card, so a click anywhere opens the auction,
              while screen readers hear a short link with only the title in it. */}
          <Link to={`/auctions/${auction.id}`} className="outline-none after:absolute after:inset-0">
            {auction.title}
          </Link>
        </h2>

        {/* mt-auto pushes the prices to the bottom, so they line up even if a title is longer. */}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-3">
          <div>
            <p className="text-sm text-slate-400">{getPriceLabel(auction.status)}</p>
            <p className="text-xl font-bold text-accent">{formatPrice(auction.currentPrice)}</p>
            {/* Not "buyNowPrice && ...": for the number 0 that would print a 0 on the page. */}
            {auction.buyNowPrice !== null && !isOver(auction.status) && (
              <p className="text-sm text-slate-400">Hemen al: {formatPrice(auction.buyNowPrice)}</p>
            )}
          </div>

          <div className="text-right">
            <p className="text-sm text-slate-400">{time.label}</p>
            {/* tabular-nums: all digits are equally wide, so the text doesn't shake every second. */}
            <p
              className={`flex items-center justify-end gap-1.5 text-sm font-semibold tabular-nums ${time.isEndingSoon ? 'text-warning' : ''}`}
            >
              <Clock className="size-4 shrink-0" />
              {time.text}
            </p>
          </div>
        </div>
      </div>

      {/* After the link in the code, so it lies above the link's ::after and can be clicked. */}
      {action && <div className="absolute top-3 right-3">{action}</div>}
    </article>
  )
}
