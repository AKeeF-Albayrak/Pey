import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Pagination } from '../../../shared/components/Pagination'
import { useAuctions } from '../api/useAuctions'
import { AuctionCard } from '../components/AuctionCard'
import { CategoryFilter } from '../components/CategoryFilter'

export function AuctionListPage() {
  // The page number and the category live in the URL, not in useState: the back button works,
  // a refresh keeps the place, and the link can be shared.
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams.get('page'))
  const categoryId = searchParams.get('categoryId') ?? undefined

  const auctions = useAuctions(page, categoryId)

  function changePage(nextPage: number) {
    // Start from a copy of the current values, so the category stays selected.
    const next = new URLSearchParams(searchParams)
    next.set('page', String(nextPage))
    setSearchParams(next)
  }

  function changeCategory(nextCategoryId: string | undefined) {
    // Start empty, which also drops the page: page 3 of the old list may not exist in the new one.
    setSearchParams(nextCategoryId ? { categoryId: nextCategoryId } : {})
  }

  return (
    <>
      <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700 bg-slate-800 p-6">
        <div>
          <h1 className="text-2xl font-bold">Süreli açık artırmalar, anlık teklifler</h1>
          <p className="mt-1 text-slate-400">
            Beğendiğin ürüne teklif ver ya da hemen al fiyatıyla süreyi beklemeden sahip ol.
          </p>
        </div>
        {auctions.data && (
          <span className="rounded-full bg-slate-900 px-4 py-2 text-sm">{auctions.data.totalCount} açık artırma</span>
        )}
      </section>

      <CategoryFilter selectedId={categoryId} onSelect={changeCategory} />
      <p className="mt-2 mb-4 text-sm text-slate-400">Sıralama: Bitişe en yakın</p>

      <AuctionResults auctions={auctions} onPageChange={changePage} />
    </>
  )
}

type AuctionResultsProps = {
  // "Whatever useAuctions returns", so the type never has to be written by hand.
  auctions: ReturnType<typeof useAuctions>
  onPageChange: (page: number) => void
}

// Exactly one of four things is on screen: loading, error, empty or the cards.
function AuctionResults({ auctions, onPageChange }: AuctionResultsProps) {
  if (auctions.isPending) {
    return <AuctionGridSkeleton />
  }

  if (auctions.isError) {
    return (
      <Message text="İlanlar yüklenemedi.">
        <button
          type="button"
          disabled={auctions.isFetching}
          onClick={() => auctions.refetch()}
          className="cursor-pointer text-cyan-400 hover:underline disabled:opacity-40"
        >
          {auctions.isFetching ? 'Deneniyor...' : 'Tekrar dene'}
        </button>
      </Message>
    )
  }

  const { items, page, totalPages, hasNextPage } = auctions.data

  // Also reached by an address like ?page=99, which is past the last page.
  if (items.length === 0) {
    return (
      <Message text="Burada gösterilecek ilan yok.">
        <Link to="/" className="text-cyan-400 hover:underline">
          Tüm ilanları gör
        </Link>
      </Message>
    )
  }

  return (
    // isPlaceholderData: the old page is still shown while the new one loads, so dim it.
    <div className={auctions.isPlaceholderData ? 'opacity-50' : ''}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

function Message({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center">
      <p className="mb-3">{text}</p>
      {children}
    </div>
  )
}

// The URL can contain anything (?page=abc, ?page=-1); fall back to page 1 instead of asking the
// API for a page that can't exist.
function parsePage(value: string | null) {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}
