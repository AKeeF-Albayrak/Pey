import { Link, useParams } from 'react-router'
import { isNotFound } from '../../../shared/api/errors'
import { LoadError } from '../../../shared/components/LoadError'
import { Message } from '../../../shared/components/Message'
import { useAuction } from '../api/useAuction'
import { OwnerActions } from '../components/OwnerActions'
import { PricePanel } from '../components/PricePanel'
import { StatusBadge } from '../components/StatusBadge'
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
        <Link to="/" className="text-cyan-400 hover:underline">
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

      {/* Phone: one column, in the order written here (photo, price, description).
          Desktop: the price panel moves to a second column next to the other two.
          grid-cols-1 and minmax(0,1fr) let the column be narrower than its content; without them a
          very long word would make the whole page wider than the screen. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
        <div>
          {/* Placeholder until photos arrive (part E). */}
          <div className="aspect-video rounded-xl bg-slate-700 p-4">
            <StatusBadge status={auction.status} />
          </div>
          <h1 className="mt-5 text-2xl font-bold wrap-break-word">{auction.title}</h1>
        </div>

        {/* sticky: the price stays visible while a long description scrolls. self-start is needed,
            otherwise the box is as tall as the grid and has no room to stick. */}
        <aside className="lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <PricePanel auction={auction} />
          <WatchButton auction={auction} />
          <OwnerActions auction={auction} />
        </aside>

        <section>
          <h2 className="mb-2 text-lg font-semibold">Açıklama</h2>
          {/* pre-line keeps the seller's line breaks. The text comes from a user, and React prints it
              as text, never as HTML, so a <script> in a description can't run. */}
          <p className="whitespace-pre-line text-slate-300 wrap-break-word">{auction.description}</p>
        </section>
      </div>
    </>
  )
}

function DetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Yükleniyor"
      className="grid animate-pulse gap-6 pt-9 lg:grid-cols-[minmax(0,1fr)_22rem]"
    >
      <div>
        <div className="aspect-video rounded-xl bg-slate-800" />
        <div className="mt-5 h-8 w-2/3 rounded bg-slate-800" />
      </div>
      <div className="h-96 rounded-xl bg-slate-800" />
    </div>
  )
}
