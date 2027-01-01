import { Link } from 'react-router'
import { Thumbnail } from '../../../shared/components/Thumbnail'

type AuctionTitleCellProps = { title: string; imageUrl: string | null; to?: string }

// Small photo + title: the first column of every table about auctions.
export function AuctionTitleCell({ title, imageUrl, to }: AuctionTitleCellProps) {
  return (
    <div className="flex min-w-0 items-center gap-3 max-lg:col-span-2">
      <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg">
        <Thumbnail url={imageUrl} />
      </div>
      {to ? (
        <Link to={to} className="line-clamp-2 font-semibold wrap-break-word hover:text-accent">
          {title}
        </Link>
      ) : (
        <span className="line-clamp-2 font-semibold wrap-break-word">{title}</span>
      )}
    </div>
  )
}
