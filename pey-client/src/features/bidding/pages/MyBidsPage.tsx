import { Link, useSearchParams } from 'react-router'
import { Badge } from '../../../shared/components/Badge'
import { FilterBar } from '../../../shared/components/FilterBar'
import { ListSkeleton } from '../../../shared/components/ListSkeleton'
import { LoadError } from '../../../shared/components/LoadError'
import { Message } from '../../../shared/components/Message'
import { TableList, TableRow } from '../../../shared/components/TableList'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { formatPrice } from '../../../shared/lib/format'
import { isOver } from '../../auctions/auctionStatus'
import { AuctionTitleCell } from '../../auctions/components/AuctionTitleCell'
import { useTimeInfo } from '../../auctions/hooks/useTimeInfo'
import type { MyBid } from '../api/types'
import { useMyBids } from '../api/useMyBids'

const COLUMNS = 'lg:grid-cols-[minmax(0,1fr)_9rem_9rem_10rem_6rem_10rem]'

const tabs = [
  { value: 'running', label: 'Devam eden' },
  { value: 'won', label: 'Kazandığım' },
  { value: 'lost', label: 'Kaybettiğim' },
] as const

type Tab = (typeof tabs)[number]['value']

export function MyBidsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = tabs.find(({ value }) => value === searchParams.get('tab'))?.value ?? 'running'
  const { data: bids, isPending, isFetching, refetch } = useMyBids()

  const countOf = (value: Tab) => bids?.filter((bid) => getTab(bid) === value).length ?? 0
  const visible = bids?.filter((bid) => getTab(bid) === tab) ?? []

  return (
    <>
      <h1 className="text-2xl font-bold">Tekliflerim</h1>
      <p className="mt-1 mb-4 text-slate-400">Teklif verdiğin açık artırmaları ve güncel durumunu takip et.</p>

      <FilterBar<Tab>
        options={tabs.map(({ value, label }) => ({ value, label: bids ? `${label} (${countOf(value)})` : label }))}
        selected={tab}
        onSelect={(value) => setSearchParams({ tab: value })}
      />

      <div className="mt-4">
        {isPending ? (
          <ListSkeleton />
        ) : !bids ? (
          <LoadError text="Tekliflerin yüklenemedi." isRetrying={isFetching} onRetry={() => refetch()} />
        ) : visible.length === 0 ? (
          <Message text="Burada gösterilecek teklifin yok.">
            <Link to="/" className="text-accent hover:underline">
              İlanlara göz at
            </Link>
          </Message>
        ) : (
          <TableList
            columns={COLUMNS}
            headings={['İlan', 'Benim teklifim', tab === 'running' ? 'Güncel fiyat' : 'Son fiyat', tab === 'running' ? 'Kalan süre' : 'Bitiş', 'Durum', 'İşlem']}
          >
            {visible.map((bid) => (
              <BidRow key={bid.auction.id} bid={bid} />
            ))}
          </TableList>
        )}
      </div>
    </>
  )
}

function getTab({ auction, position }: MyBid): Tab {
  if (!isOver(auction.status)) {
    return 'running'
  }

  return position === 'leading' ? 'won' : 'lost'
}

function BidRow({ bid }: { bid: MyBid }) {
  const { auction, myAmount, position } = bid
  const time = useTimeInfo(auction)
  const url = `/auctions/${auction.id}`
  const tab = getTab(bid)
  const isLeading = position === 'leading'

  return (
    <TableRow columns={COLUMNS}>
      <AuctionTitleCell title={auction.title} imageUrl={auction.imageUrl} to={url} />
      {/* On a phone the headings are hidden, so the amounts need their names here. */}
      <span className="tabular-nums">
        <span className="text-sm text-slate-400 lg:hidden">Benim teklifim: </span>
        <span className={isLeading ? 'font-semibold text-accent' : 'text-slate-300'}>{formatPrice(myAmount)}</span>
      </span>
      <span className="font-semibold tabular-nums max-lg:text-right">
        <span className="text-sm font-normal text-slate-400 lg:hidden">{tab === 'running' ? 'Güncel: ' : 'Son: '}</span>
        {formatPrice(auction.currentPrice)}
      </span>
      <span className={`text-sm tabular-nums ${time.isEndingSoon ? 'font-semibold text-warning' : 'text-slate-300'}`}>
        {time.text}
      </span>
      <span className="max-lg:text-right">
        {tab === 'running' ? (
          <Badge tone={isLeading ? 'success' : 'danger'}>{isLeading ? 'Öndesin' : 'Geçildin'}</Badge>
        ) : (
          <Badge tone={isLeading ? 'success' : 'neutral'}>{isLeading ? 'Kazandın' : 'Kaybettin'}</Badge>
        )}
      </span>
      <div className="flex justify-end text-sm max-lg:col-span-2">
        {tab === 'won' ? (
          <Link to="/me/payments" className={buttonStyles.success}>
            Ödemeye geç
          </Link>
        ) : tab === 'running' && !isLeading ? (
          <Link to={url} className={buttonStyles.primary}>
            Tekrar teklif ver
          </Link>
        ) : (
          <Link to={url} className={buttonStyles.dark}>
            Görüntüle
          </Link>
        )}
      </div>
    </TableRow>
  )
}
