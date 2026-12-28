import { Link, useSearchParams } from 'react-router'
import { Message } from '../../../shared/components/Message'
import { parsePage } from '../../../shared/lib/parsePage'
import { useWatchlist } from '../api/useWatchlist'
import { AuctionResults } from '../components/AuctionResults'

export function WatchlistPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const auctions = useWatchlist(parsePage(searchParams.get('page')))

  return (
    <>
      <h1 className="text-2xl font-bold">Takip ettiklerim</h1>
      <p className="mt-2 mb-4 text-sm text-slate-400">Sıralama: Son eklenen</p>

      <AuctionResults auctions={auctions} onPageChange={(page) => setSearchParams({ page: String(page) })}>
        <Message text="Burada gösterilecek ilan yok. Bir ilanın sayfasındaki “Takip et” düğmesiyle ekleyebilirsin.">
          <Link to="/" className="text-cyan-400 hover:underline">
            İlanlara göz at
          </Link>
        </Message>
      </AuctionResults>
    </>
  )
}
