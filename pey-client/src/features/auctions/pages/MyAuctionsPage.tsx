import { Link, useSearchParams } from 'react-router'
import { FilterBar } from '../../../shared/components/FilterBar'
import { Message } from '../../../shared/components/Message'
import { parsePage } from '../../../shared/lib/parsePage'
import type { AuctionStatus } from '../api/types'
import { useMyAuctions } from '../api/useMyAuctions'
import { allStatuses, statusLabels } from '../auctionStatus'
import { AuctionResults } from '../components/AuctionResults'

const statusOptions = allStatuses.map((status) => ({ value: status, label: statusLabels[status] }))

export function MyAuctionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePage(searchParams.get('page'))
  // find instead of a cast: an unknown ?status=abc becomes undefined, so everything is shown.
  const status = allStatuses.find((value) => value === searchParams.get('status'))

  const auctions = useMyAuctions(page, status)

  function changePage(nextPage: number) {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(nextPage))
    setSearchParams(next)
  }

  function changeStatus(nextStatus: AuctionStatus | undefined) {
    setSearchParams(nextStatus ? { status: nextStatus } : {})
  }

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">İlanlarım</h1>

      <FilterBar options={statusOptions} selected={status} onSelect={changeStatus} />
      <p className="mt-2 mb-4 text-sm text-slate-400">Sıralama: En yeni</p>

      <AuctionResults auctions={auctions} onPageChange={changePage}>
        <Message text={status ? 'Bu durumda ilanın yok.' : 'Burada gösterilecek ilanın yok.'}>
          <Link to="/sell" className="text-cyan-400 hover:underline">
            İlan ver
          </Link>
        </Message>
      </AuctionResults>
    </>
  )
}
