import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import type { PagedResponse } from '../../../shared/api/types'
import { LoadError } from '../../../shared/components/LoadError'
import { Pagination } from '../../../shared/components/Pagination'
import type { AuctionListItem } from '../api/types'
import { AuctionCard } from './AuctionCard'

type AuctionResultsProps = {
  // What useAuctions and useMyAuctions return: the state of a request for one page of auctions.
  auctions: UseQueryResult<PagedResponse<AuctionListItem>>
  onPageChange: (page: number) => void
  children: ReactNode // Shown when the list is empty; each page has its own text for that.
}

// Exactly one of four things is on screen: loading, error, empty or the cards.
export function AuctionResults({ auctions, onPageChange, children }: AuctionResultsProps) {
  if (auctions.isPending) {
    return <AuctionGridSkeleton />
  }

  if (auctions.isError) {
    return (
      <LoadError text="İlanlar yüklenemedi." isRetrying={auctions.isFetching} onRetry={() => auctions.refetch()} />
    )
  }

  const { items, page, totalPages, hasNextPage } = auctions.data

  // Also reached by an address like ?page=99, which is past the last page.
  if (items.length === 0) {
    return children
  }

  return (
    // isPlaceholderData: the old page is still shown while the new one loads, so dim it.
    <div className={auctions.isPlaceholderData ? 'opacity-50' : ''}>
      {/* grid-cols-1 looks unnecessary, but without it a very long word stretches the page on a phone. */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((auction) => (
          <AuctionCard key={auction.id} auction={auction} />
        ))}
      </div>
      <Pagination page={page} totalPages={totalPages} hasNextPage={hasNextPage} onPageChange={onPageChange} />
    </div>
  )
}

// Gray boxes in the shape of the real cards, so the page doesn't jump when the data arrives.
function AuctionGridSkeleton() {
  return (
    <div role="status" aria-label="Yükleniyor" className="grid animate-pulse gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        // The index is fine as a key here: these boxes never change order.
        <div key={index} className="overflow-hidden rounded-xl border border-slate-700 bg-slate-800">
          <div className="aspect-video bg-slate-700" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-1/3 rounded bg-slate-700" />
            <div className="h-5 w-3/4 rounded bg-slate-700" />
            <div className="h-7 w-1/2 rounded bg-slate-700" />
          </div>
        </div>
      ))}
    </div>
  )
}
