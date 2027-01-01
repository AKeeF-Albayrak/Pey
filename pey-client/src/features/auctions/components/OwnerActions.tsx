import { Link, useLocation } from 'react-router'
import { getProblem } from '../../../shared/api/errors'
import { FormError } from '../../../shared/components/FormError'
import { PrimaryButton } from '../../../shared/components/PrimaryButton'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import type { AuctionDetail } from '../api/types'
import { useAuctionAction } from '../api/useAuctionAction'
import { canCancel, canEdit } from '../auctionStatus'
import { CancelAuctionButton } from './CancelAuctionButton'

// What the seller can do with this auction right now. The API checks the owner again on every request.
export function OwnerActions({ auction }: { auction: AuctionDetail }) {
  const { mutate, isPending, error } = useAuctionAction(auction.id)
  // Set by the "create" page if the auction was saved but publishing it failed.
  const notice = (useLocation().state as { notice?: string } | null)?.notice

  return (
    <div className="grid gap-3">
      {auction.status === 'Draft' && (
        <PrimaryButton isBusy={isPending} onClick={() => mutate('publish')}>
          Yayınla
        </PrimaryButton>
      )}
      {canEdit(auction.status) && (
        <div className="grid grid-cols-2 gap-3">
          <Link to={`/auctions/${auction.id}/edit`} className={buttonStyles.dark}>
            Düzenle
          </Link>
          <Link to={`/auctions/${auction.id}/images`} className={buttonStyles.dark}>
            Fotoğraflar
          </Link>
        </div>
      )}
      {canCancel(auction) && <CancelAuctionButton isBusy={isPending} onConfirm={() => mutate('cancel')} />}
      {/* Outside the conditions: after a 409 the status may change and the button disappear, but the
          seller should still read why. */}
      <FormError
        message={error ? (getProblem(error)?.detail ?? 'Bir sorun oluştu. Lütfen tekrar dene.') : notice}
      />
    </div>
  )
}
