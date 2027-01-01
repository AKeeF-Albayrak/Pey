import { Link, useSearchParams } from 'react-router'
import { FilterBar } from '../../../shared/components/FilterBar'
import { ListSkeleton } from '../../../shared/components/ListSkeleton'
import { LoadError } from '../../../shared/components/LoadError'
import { Message } from '../../../shared/components/Message'
import { Pagination } from '../../../shared/components/Pagination'
import { TableList } from '../../../shared/components/TableList'
import { parsePage } from '../../../shared/lib/parsePage'
import type { AuctionStatus } from '../api/types'
import { useMyAuctions } from '../api/useMyAuctions'
import { allStatuses, statusLabels } from '../auctionStatus'
import { MyAuctionRow } from '../components/MyAuctionRow'

const COLUMNS = 'lg:grid-cols-[minmax(0,1fr)_6rem_8rem_5rem_10rem_13rem]'
const statusOptions = [
  { value: undefined, label: 'Tümü' },
  ...allStatuses.map((status) => ({ value: status, label: statusLabels[status] })),
]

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
      <h1 className="text-2xl font-bold">İlanlarım</h1>
      <p className="mt-1 mb-4 text-slate-400">
        Yayındaki, planlanan ve tamamlanan açık artırmalarını buradan yönet.
        {auctions.data && ` Gösterilen: ${auctions.data.totalCount} ilan.`}
      </p>

      <FilterBar options={statusOptions} selected={status} onSelect={changeStatus} />
      <div className="mt-4">{renderList()}</div>
    </>
  )

  function renderList() {
    if (auctions.isPending) {
      return <ListSkeleton />
    }

    if (auctions.isError) {
      return (
        <LoadError text="İlanların yüklenemedi." isRetrying={auctions.isFetching} onRetry={() => auctions.refetch()} />
      )
    }

    if (auctions.data.items.length === 0) {
      return (
        <Message text={status ? 'Bu durumda ilanın yok.' : 'Burada gösterilecek ilanın yok.'}>
          <Link to="/sell" className="text-accent hover:underline">
            İlan ver
          </Link>
        </Message>
      )
    }

    const { items, totalPages, hasNextPage } = auctions.data

    return (
      // isPlaceholderData: the old page is still shown while the new one loads, so dim it.
      <div className={auctions.isPlaceholderData ? 'opacity-50' : ''}>
        <TableList columns={COLUMNS} headings={['İlan', 'Durum', 'Güncel fiyat', 'Teklif', 'Bitiş zamanı', 'İşlemler']}>
          {items.map((auction) => (
            <MyAuctionRow key={auction.id} auction={auction} columns={COLUMNS} />
          ))}
        </TableList>
        <Pagination page={page} totalPages={totalPages} hasNextPage={hasNextPage} onPageChange={changePage} />
      </div>
    )
  }
}
