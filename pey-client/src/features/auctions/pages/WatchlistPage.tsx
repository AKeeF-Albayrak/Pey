import { BookmarkX } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Message } from '../../../shared/components/Message'
import { parsePage } from '../../../shared/lib/parsePage'
import { useToggleWatch } from '../api/useToggleWatch'
import { useWatchlist } from '../api/useWatchlist'
import { AuctionCard } from '../components/AuctionCard'
import { AuctionResults } from '../components/AuctionResults'

export function WatchlistPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const auctions = useWatchlist(parsePage(searchParams.get('page')))

  return (
    <>
      <h1 className="text-2xl font-bold">Takip listem</h1>
      <p className="mt-1 mb-5 text-slate-400">
        {auctions.data ? `Takip ettiğin ${auctions.data.totalCount} ilan. ` : ''}Biten ilanlar soluk gösterilir.
      </p>

      <AuctionResults
        auctions={auctions}
        onPageChange={(page) => setSearchParams({ page: String(page) })}
        renderCard={(auction) => (
          <AuctionCard auction={auction} dimWhenOver action={<UnwatchButton auctionId={auction.id} />} />
        )}
      >
        <Message text="Burada gösterilecek ilan yok. Bir ilanın sayfasındaki “Takip et” düğmesiyle ekleyebilirsin.">
          <Link to="/" className="text-accent hover:underline">
            İlanlara göz at
          </Link>
        </Message>
      </AuctionResults>
    </>
  )
}

function UnwatchButton({ auctionId }: { auctionId: string }) {
  const { mutate, isPending, isError } = useToggleWatch(auctionId)

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => mutate(false)}
      className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-page/90 px-3 py-1.5 text-xs font-medium hover:bg-line disabled:opacity-50"
    >
      <BookmarkX className="size-4" />
      {isError ? 'Olmadı, tekrar dene' : 'Takipten çıkar'}
    </button>
  )
}
