import { Link, useLocation } from 'react-router'
import { FormError } from '../../../shared/components/FormError'
import { useAuthStore } from '../../../stores/authStore'
import type { AuctionDetail } from '../api/types'
import { useToggleWatch } from '../api/useToggleWatch'

const buttonClass =
  'block w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-center font-medium ' +
  'hover:bg-slate-700 disabled:cursor-default disabled:opacity-50'

export function WatchButton({ auction }: { auction: AuctionDetail }) {
  const userId = useAuthStore((state) => state.session?.userId)
  const location = useLocation()
  const { mutate, isPending, isError } = useToggleWatch(auction.id)

  // Sellers find their own auctions under "İlanlarım".
  if (userId === auction.sellerId) {
    return null
  }

  // A visitor sees the same button, but it leads to the login page and from there back here.
  if (!userId) {
    return (
      <Link to="/login" state={{ from: location.pathname }} className={`mt-4 ${buttonClass}`}>
        Takip et
      </Link>
    )
  }

  return (
    <div className="mt-4 space-y-3">
      <button type="button" disabled={isPending} onClick={() => mutate(!auction.isWatching)} className={buttonClass}>
        {auction.isWatching ? 'Takibi bırak' : 'Takip et'}
      </button>
      <FormError message={isError ? 'Bir sorun oluştu. Lütfen tekrar dene.' : undefined} />
    </div>
  )
}
