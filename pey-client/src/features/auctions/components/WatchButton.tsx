import { Bookmark, BookmarkCheck } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { FormError } from '../../../shared/components/FormError'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { useAuthStore } from '../../../stores/authStore'
import type { AuctionDetail } from '../api/types'
import { useToggleWatch } from '../api/useToggleWatch'
import { isOver } from '../auctionStatus'

export function WatchButton({ auction }: { auction: AuctionDetail }) {
  const userId = useAuthStore((state) => state.session?.userId)
  const location = useLocation()
  const { mutate, isPending, isError } = useToggleWatch(auction.id)

  // Sellers find their own auctions under "İlanlarım", and a finished one has nothing left to follow.
  if (userId === auction.sellerId || isOver(auction.status)) {
    return null
  }

  // A visitor sees the same button, but it leads to the login page and from there back here.
  if (!userId) {
    return (
      <Link to="/login" state={{ from: location.pathname }} className={`w-full ${buttonStyles.dark}`}>
        <Bookmark className="size-4" /> Takip et
      </Link>
    )
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={isPending}
        onClick={() => mutate(!auction.isWatching)}
        className={`w-full ${buttonStyles.dark}`}
      >
        {auction.isWatching ? <BookmarkCheck className="size-4 text-accent" /> : <Bookmark className="size-4" />}
        {auction.isWatching ? 'Takibi bırak' : 'Takip et'}
      </button>
      <FormError message={isError ? 'Bir sorun oluştu. Lütfen tekrar dene.' : undefined} />
    </div>
  )
}
