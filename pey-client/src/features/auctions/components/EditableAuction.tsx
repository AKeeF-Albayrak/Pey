import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { isNotFound } from '../../../shared/api/errors'
import { LoadError } from '../../../shared/components/LoadError'
import { Message } from '../../../shared/components/Message'
import { useAuthStore } from '../../../stores/authStore'
import type { AuctionDetail } from '../api/types'
import { useAuction } from '../api/useAuction'
import { canEdit } from '../auctionStatus'

// Loads the auction from the address for the pages that change it, and shows a message instead if it
// doesn't exist, belongs to someone else or can't be changed anymore.
export function EditableAuction({ children }: { children: (auction: AuctionDetail) => ReactNode }) {
  const { id } = useParams()
  const userId = useAuthStore((state) => state.session?.userId)
  const { data: auction, error, isFetching, isFetchedAfterMount, refetch } = useAuction(id!)

  // Other pages may show the cached auction while the new one loads, but a form can't: it reads its
  // values once, and saving would then write the old values back.
  if (!isFetchedAfterMount) {
    return <p className="text-slate-400">Yükleniyor...</p>
  }

  // Someone else's auction gives the same message as a missing one, like in the API.
  if (isNotFound(error) || (auction && auction.sellerId !== userId)) {
    return (
      <Message text="Bu ilan bulunamadı.">
        <Link to="/me/auctions" className="text-accent hover:underline">
          İlanlarıma dön
        </Link>
      </Message>
    )
  }

  if (!auction) {
    return <LoadError text="İlan yüklenemedi." isRetrying={isFetching} onRetry={() => refetch()} />
  }

  if (!canEdit(auction.status)) {
    return (
      <Message text="Başlamış veya bitmiş bir ilan düzenlenemez.">
        <Link to={`/auctions/${auction.id}`} className="text-accent hover:underline">
          İlana dön
        </Link>
      </Message>
    )
  }

  return children(auction)
}
