import { Bookmark, ChevronDown, CircleUserRound, CreditCard, Gavel, List, LogOut } from 'lucide-react'
import { Link } from 'react-router'
import { logout } from '../../../shared/api/session'
import { HeaderPopover } from '../../../shared/components/HeaderPopover'
import type { Me } from '../api/useMe'

const itemClass = 'flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-line'

export function AccountMenu({ me }: { me: Me | undefined }) {
  return (
    <HeaderPopover
      label={me?.fullName ?? 'Hesabım'}
      button={
        <>
          <CircleUserRound className="size-5 shrink-0" />
          {/* On a phone only the icon fits. */}
          <span className="max-w-32 truncate max-sm:hidden">{me?.fullName ?? 'Hesabım'}</span>
          <ChevronDown className="size-4 shrink-0 max-sm:hidden" />
        </>
      }
    >
      {me?.roles.includes('Seller') && (
        <Link to="/me/auctions" className={itemClass}>
          <List className="size-4" /> İlanlarım
        </Link>
      )}
      <Link to="/me/bids" className={itemClass}>
        <Gavel className="size-4" /> Tekliflerim
      </Link>
      <Link to="/me/watchlist" className={itemClass}>
        <Bookmark className="size-4" /> Takip listem
      </Link>
      <Link to="/me/payments" className={itemClass}>
        <CreditCard className="size-4" /> Ödemelerim
      </Link>
      <button type="button" onClick={() => logout()} className={itemClass}>
        <LogOut className="size-4" /> Çıkış
      </button>
    </HeaderPopover>
  )
}
