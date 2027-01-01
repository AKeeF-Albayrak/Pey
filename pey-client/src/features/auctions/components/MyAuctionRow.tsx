import { Link } from 'react-router'
import { getProblem } from '../../../shared/api/errors'
import { FormError } from '../../../shared/components/FormError'
import { TableRow } from '../../../shared/components/TableList'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { formatDateTime, formatPrice } from '../../../shared/lib/format'
import type { AuctionListItem } from '../api/types'
import { useAuctionAction } from '../api/useAuctionAction'
import { canCancel, canEdit } from '../auctionStatus'
import { AuctionTitleCell } from './AuctionTitleCell'
import { CancelAuctionButton } from './CancelAuctionButton'
import { StatusBadge } from './StatusBadge'

type MyAuctionRowProps = { auction: AuctionListItem; columns: string }

// A component per row, because each row needs its own "busy" and "failed".
export function MyAuctionRow({ auction, columns }: MyAuctionRowProps) {
  const { mutate, isPending, error } = useAuctionAction(auction.id)
  const url = `/auctions/${auction.id}`

  return (
    <TableRow columns={columns}>
      <AuctionTitleCell title={auction.title} imageUrl={auction.imageUrl} to={url} />
      <span>
        <StatusBadge status={auction.status} />
      </span>
      <span className="font-semibold tabular-nums max-lg:text-right">{formatPrice(auction.currentPrice)}</span>
      <span className="text-sm text-slate-400 tabular-nums">{auction.bidCount} teklif</span>
      <span className="text-sm text-slate-400 tabular-nums max-lg:text-right">{formatDateTime(auction.endsAt)}</span>

      <div className="flex justify-end gap-2 text-sm max-lg:col-span-2">
        {canEdit(auction.status) ? (
          <Link to={`${url}/edit`} className={buttonStyles.dark}>
            Düzenle
          </Link>
        ) : (
          <Link to={url} className={buttonStyles.dark}>
            Görüntüle
          </Link>
        )}
        {canCancel(auction) && <CancelAuctionButton isBusy={isPending} onConfirm={() => mutate('cancel')} />}
        {auction.status === 'Draft' && (
          <button type="button" disabled={isPending} onClick={() => mutate('publish')} className={buttonStyles.primary}>
            {isPending ? 'Bekle...' : 'Yayınla'}
          </button>
        )}
      </div>

      {error && (
        <div className="col-span-full">
          <FormError message={getProblem(error)?.detail ?? 'Bir sorun oluştu. Lütfen tekrar dene.'} />
        </div>
      )}
    </TableRow>
  )
}
