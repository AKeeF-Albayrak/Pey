import { useState } from 'react'
import { Link } from 'react-router'
import { getProblem } from '../../../shared/api/errors'
import { FormError } from '../../../shared/components/FormError'
import { PrimaryButton } from '../../../shared/components/PrimaryButton'
import { useAuthStore } from '../../../stores/authStore'
import type { AuctionDetail } from '../api/types'
import { useAuctionAction } from '../api/useAuctionAction'
import { canEdit } from '../auctionStatus'

// What the seller can do with this auction right now. Visitors see nothing here; the API checks the
// owner again on every request.
export function OwnerActions({ auction }: { auction: AuctionDetail }) {
  const userId = useAuthStore((state) => state.session?.userId)
  const { mutate, isPending, error } = useAuctionAction(auction.id)

  const isOwner = userId === auction.sellerId
  const canPublish = auction.status === 'Draft'
  const canCancel = (auction.status === 'Scheduled' || auction.status === 'Active') && auction.bidCount === 0

  if (!isOwner) {
    return null
  }

  return (
    <div className="mt-4 space-y-3">
      {canPublish && (
        <PrimaryButton isBusy={isPending} onClick={() => mutate('publish')}>
          Yayınla
        </PrimaryButton>
      )}
      {canEdit(auction.status) && (
        <Link
          to={`/auctions/${auction.id}/edit`}
          className="block rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-center font-medium hover:bg-slate-700"
        >
          Düzenle
        </Link>
      )}
      {canCancel && <CancelButton isBusy={isPending} onConfirm={() => mutate('cancel')} />}
      {/* Outside the conditions: after a 409 the status may change and the button disappear, but the
          seller should still read why. */}
      <FormError
        message={error ? (getProblem(error)?.detail ?? 'Bir sorun oluştu. Lütfen tekrar dene.') : undefined}
      />
    </div>
  )
}

// Asks once more, because a cancelled auction can't be brought back.
function CancelButton({ isBusy, onConfirm }: { isBusy: boolean; onConfirm: () => void }) {
  const [isAsking, setIsAsking] = useState(false)
  const buttonClass =
    'w-full cursor-pointer rounded-lg border px-4 py-2 font-medium disabled:cursor-default disabled:opacity-50'

  if (!isAsking) {
    return (
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className={`${buttonClass} border-red-900 text-red-300 hover:bg-red-950`}
      >
        İlanı iptal et
      </button>
    )
  }

  return (
    <div className="rounded-xl border border-red-900 p-4">
      <p className="mb-3">İlan iptal edilsin mi? Bu işlem geri alınamaz.</p>
      <div className="flex gap-3">
        {/* autoFocus on the harmless choice: the clicked button is gone, and Enter must not cancel. */}
        <button
          type="button"
          autoFocus
          disabled={isBusy}
          onClick={() => setIsAsking(false)}
          className={`${buttonClass} border-slate-700 bg-slate-800 hover:bg-slate-700`}
        >
          Vazgeç
        </button>
        <button
          type="button"
          disabled={isBusy}
          onClick={onConfirm}
          className={`${buttonClass} border-red-900 bg-red-900 text-red-100 hover:bg-red-800`}
        >
          {isBusy ? 'Bekle...' : 'Evet, iptal et'}
        </button>
      </div>
    </div>
  )
}
