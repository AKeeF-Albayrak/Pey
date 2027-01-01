import type { UseQueryResult } from '@tanstack/react-query'
import { Fragment } from 'react'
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
  columns?: 2 | 3
  renderCard?: (auction: AuctionListItem) => ReactNode // For a page that needs more than the plain card.
  children: ReactNode // Shown when the list is empty; each page has its own text for that.
}

// Exactly one of four things is on screen: loading, error, empty or the cards.
export function AuctionResults({
  auctions,
  onPageChange,
  columns = 3,
  renderCard = (auction) => <AuctionCard auction={auction} />,
  children,
}: AuctionResultsProps) {
  // Whole class names, never `lg:grid-cols-${columns}`: Tailwind only finds classes that are written
  // out somewhere in the code.
  // grid-cols-1 looks unnecessary, but without it a very long word stretches the page on a phone.
  const gridClass = `grid grid-cols-1 gap-4 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''}`

  if (auctions.isPending) {
    return <AuctionGridSkeleton gridClass={gridClass} />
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
      <div className={gridClass}>
        {items.map((auction) => (
          <Fragment key={auction.id}>{renderCard(auction)}</Fragment>
        ))}
      </div>
      <Pagination page={page} totalPages={totalPages} hasNextPage={hasNextPage} onPageChange={onPageChange} />
    </div>
  )
}

// Gray boxes in the shape of the real cards, so the page doesn't jump when the data arrives.
function AuctionGridSkeleton({ gridClass }: { gridClass: string }) {
  return (
    <div role="status" aria-label="Yükleniyor" className={`animate-pulse ${gridClass}`}>
      {Array.from({ length: 6 }, (_, index) => (
        // The index is fine as a key here: these boxes never change order.
        <div key={index} className="overflow-hidden rounded-xl border border-line bg-panel">
          <div className="aspect-4/3 bg-line" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-1/3 rounded bg-line" />
            <div className="h-5 w-3/4 rounded bg-line" />
            <div className="h-7 w-1/2 rounded bg-line" />
          </div>
        </div>
      ))}
    </div>
  )
}
