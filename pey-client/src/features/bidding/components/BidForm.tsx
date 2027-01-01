import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { formatPrice } from '../../../shared/lib/format'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import type { AuctionDetail } from '../../auctions/api/types'
import { getMinimumBid } from '../bidPanelState'

// Only the look for now: both buttons say that bidding isn't open yet.
// TODO (phase 2): POST /auctions/{id}/bids
export function BidForm({ auction }: { auction: AuctionDetail }) {
  const inputId = useId()
  const [isNoticeShown, setIsNoticeShown] = useState(false)
  const minimum = getMinimumBid(auction)

  function handleSubmit(event: FormEvent) {
    event.preventDefault() // Otherwise the browser would reload the page to send the form.
    setIsNoticeShown(true)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor={inputId} className="mb-1 block text-sm font-medium max-lg:sr-only">
          Teklif tutarı (₺)
        </label>
        {/* Next to each other on a phone, below each other on a wide screen. */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          {/* key: a new minimum (someone else bid) makes a new input with the new amount in it. */}
          <input
            key={minimum}
            id={inputId}
            inputMode="decimal"
            defaultValue={minimum}
            className="w-full min-w-0 rounded-lg border border-line bg-page px-3 py-2 font-semibold tabular-nums outline-none focus:border-accent"
          />
          <p className="text-sm text-slate-400 max-lg:order-last max-lg:col-span-2 lg:-mt-2">
            En az {formatPrice(minimum)}
          </p>
          <button type="submit" className={buttonStyles.primary}>
            Teklif ver
          </button>
        </div>
      </div>

      {auction.buyNowPrice !== null && (
        <button type="button" onClick={() => setIsNoticeShown(true)} className={`w-full ${buttonStyles.secondary}`}>
          Hemen al — {formatPrice(auction.buyNowPrice)}
        </button>
      )}

      {isNoticeShown && (
        <p role="alert" className="text-sm text-warning">
          Teklif verme henüz açılmadı.
        </p>
      )}
    </form>
  )
}
