import { Link, useLocation } from 'react-router'
import { formatPrice } from '../../../shared/lib/format'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { useAuthStore } from '../../../stores/authStore'
import type { AuctionDetail } from '../../auctions/api/types'
import { getPriceLabel } from '../../auctions/auctionStatus'
import { OwnerActions } from '../../auctions/components/OwnerActions'
import { WatchButton } from '../../auctions/components/WatchButton'
import { useTimeInfo } from '../../auctions/hooks/useTimeInfo'
import { useAuctionBids } from '../api/useAuctionBids'
import { getMinimumBid, getPanelState, panelNotices } from '../bidPanelState'
import { BidForm } from './BidForm'

const noticeColors = {
  neutral: 'bg-page text-slate-300',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
}

const borderColors = {
  neutral: 'border-line',
  success: 'border-success',
  warning: 'border-warning',
}

// The price, the time and what this visitor can do about it. Which of the states applies is decided
// in bidPanelState.ts; here it is only drawn.
export function BidPanel({ auction }: { auction: AuctionDetail }) {
  const userId = useAuthStore((state) => state.session?.userId)
  const { data } = useAuctionBids(auction.id)
  const time = useTimeInfo(auction)
  const location = useLocation()

  const state = getPanelState({
    status: auction.status,
    isLoggedIn: userId !== undefined,
    isOwner: userId === auction.sellerId,
    position: data?.myPosition ?? 'none',
    remaining: time.remaining,
  })
  const notice = panelNotices[state]
  const tone = notice?.tone ?? 'neutral'

  return (
    <div className={`space-y-3 bg-panel max-lg:border-t lg:space-y-4 lg:rounded-xl lg:border lg:p-6 ${borderColors[tone]} p-4`}>
      {notice && (
        <p role="status" className={`rounded-lg px-4 py-2.5 text-sm font-medium ${noticeColors[notice.tone]}`}>
          {notice.text}
        </p>
      )}

      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{getPriceLabel(auction.status)}</p>
          <p className="text-2xl font-bold text-accent lg:text-4xl">{formatPrice(auction.currentPrice)}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-400">{time.label}</p>
          <p className={`font-semibold tabular-nums lg:text-lg ${time.isEndingSoon ? 'text-warning' : ''}`}>
            {time.text}
          </p>
        </div>
      </div>

      <p className="flex justify-between border-t border-line pt-3 text-sm max-lg:hidden">
        <span className="text-slate-400">Toplam teklif</span>
        <span className="font-semibold">{auction.bidCount} teklif</span>
      </p>

      {state === 'visitor' && (
        <>
          <p className="text-sm text-slate-400">En az {formatPrice(getMinimumBid(auction))} teklif verebilirsin.</p>
          <Link to="/login" state={{ from: location.pathname }} className={`w-full ${buttonStyles.primary}`}>
            Teklif vermek için giriş yap
          </Link>
        </>
      )}

      {(state === 'open' || state === 'outbid' || state === 'lastMinutes') && <BidForm auction={auction} />}

      {state === 'won' && (
        <Link to="/me/payments" className={`w-full ${buttonStyles.success}`}>
          Ödemeye geç
        </Link>
      )}

      {(state === 'lost' || state === 'over') && (
        <Link to="/" className={`w-full ${buttonStyles.dark}`}>
          Diğer ilanlara dön
        </Link>
      )}

      {userId === auction.sellerId && <OwnerActions auction={auction} />}
      {/* On a phone it stands next to the title (AuctionDetailPage), to keep this panel small. */}
      <div className="empty:hidden max-lg:hidden">
        <WatchButton auction={auction} />
      </div>
    </div>
  )
}
