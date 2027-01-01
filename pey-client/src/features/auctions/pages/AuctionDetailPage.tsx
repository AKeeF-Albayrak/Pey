import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { isNotFound } from '../../../shared/api/errors'
import { LoadError } from '../../../shared/components/LoadError'
import { Message } from '../../../shared/components/Message'
import { formatDateTime, formatPrice } from '../../../shared/lib/format'
import { BidHistory } from '../../bidding/components/BidHistory'
import { BidPanel } from '../../bidding/components/BidPanel'
import { useAuction } from '../api/useAuction'
import { Gallery } from '../components/Gallery'
import { WatchButton } from '../components/WatchButton'

export function AuctionDetailPage() {
  // The ":id" part of the address. TypeScript can't know which route shows this page, so it says
  // "maybe undefined"; the route in router.tsx guarantees it is there, hence the "!".
  const { id } = useParams()
  const { data: auction, isPending, error, isFetching, refetch } = useAuction(id!)

  if (isPending) {
    return <DetailSkeleton />
  }

  // Two different problems with two different ways out: a missing auction won't appear by trying
  // again. The API also answers 404 for someone else's draft, so this page can't reveal drafts.
  if (isNotFound(error)) {
    return (
      <Message text="Bu ilan bulunamadı.">
        <Link to="/" className="text-accent hover:underline">
          Tüm ilanları gör
        </Link>
      </Message>
    )
  }

  // "!auction" and not "error": if a background refresh fails, keep showing the data we have.
  if (!auction) {
    return <LoadError text="İlan yüklenemedi." isRetrying={isFetching} onRetry={() => refetch()} />
  }

  return (
    <>
      <nav aria-label="Konum" className="mb-4 text-sm text-slate-400">
        <Link to="/" className="hover:text-slate-100">
          İlanlar
        </Link>
        {' › '}
        {/* The list page reads its filter from the URL, so a plain link is enough to open it filtered. */}
        <Link to={`/?categoryId=${auction.categoryId}`} className="hover:text-slate-100">
          {auction.categoryName}
        </Link>
      </nav>

      {/* Desktop: two columns. Phone: everything below each other, with the bid panel stuck to the
          bottom of the screen. That only works with flex: in a grid, a sticky box can't leave its cell.
          minmax(0,1fr) lets the column be narrower than its content; without it a very long word
          would make the whole page wider than the screen. */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="min-w-0 space-y-6">
          <Gallery auction={auction} />

          <section className="rounded-xl border border-line bg-panel p-6">
            <h1 className="text-2xl font-bold wrap-break-word">{auction.title}</h1>
            <div className="mt-4 empty:hidden lg:hidden">
              <WatchButton auction={auction} />
            </div>
            <h2 className="mt-4 mb-2 border-t border-line pt-4 font-semibold">Açıklama</h2>
            {/* pre-line keeps the seller's line breaks. The text comes from a user, and React prints it
                as text, never as HTML, so a <script> in a description can't run. */}
            <p className="whitespace-pre-line text-slate-300 wrap-break-word">{auction.description}</p>

            {/* dl/dt/dd: a list of name-value pairs, so screen readers read each pair together. */}
            <dl className="mt-4 grid gap-x-8 gap-y-2 border-t border-line pt-4 text-sm sm:grid-cols-2">
              <Row label="Başlangıç fiyatı">{formatPrice(auction.startingPrice)}</Row>
              <Row label="Minimum artış">{formatPrice(auction.minIncrement)}</Row>
              <Row label="Başlangıç">{formatDateTime(auction.startsAt)}</Row>
              <Row label="Bitiş">{formatDateTime(auction.endsAt)}</Row>
            </dl>
          </section>

          <BidHistory auction={auction} />
        </div>

        {/* self-start is needed on a wide screen, otherwise the box is as tall as the left column and
            has no room to stick. -mx-4 and -mb-6 undo the page's padding, so it touches the edges. */}
        <aside className="sticky bottom-0 -mx-4 -mb-6 lg:top-6 lg:bottom-auto lg:mx-0 lg:mb-0 lg:self-start">
          <BidPanel auction={auction} />
        </aside>
      </div>
    </>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate-400">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Yükleniyor"
      className="grid animate-pulse gap-6 pt-9 lg:grid-cols-[minmax(0,1fr)_26rem]"
    >
      <div>
        <div className="aspect-4/3 rounded-xl bg-panel" />
        <div className="mt-5 h-8 w-2/3 rounded bg-panel" />
      </div>
      <div className="h-96 rounded-xl bg-panel" />
    </div>
  )
}
