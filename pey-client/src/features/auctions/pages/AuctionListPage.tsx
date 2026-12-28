import { Link, useSearchParams } from 'react-router'
import { Message } from '../../../shared/components/Message'
import { parsePage } from '../../../shared/lib/parsePage'
import { useAuctions } from '../api/useAuctions'
import { AuctionResults } from '../components/AuctionResults'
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

      <AuctionResults auctions={auctions} onPageChange={changePage}>
        <Message text="Burada gösterilecek ilan yok.">
          <Link to="/" className="text-cyan-400 hover:underline">
            Tüm ilanları gör
          </Link>
        </Message>
      </AuctionResults>
    </>
  )
}
