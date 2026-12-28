import { useId } from 'react'
import { Link } from 'react-router'
import { logout } from '../../../shared/api/session'
import type { Me } from '../api/useMe'

const itemClass = 'block w-full cursor-pointer rounded-lg px-4 py-2 text-left hover:bg-slate-700'

// The user's name, which opens a menu. It uses the browser's own popover: "popover" on the box and
// "popoverTarget" on the button are enough for opening it, closing it with Esc or a click outside,
// and drawing it above everything else. No useState needed.
export function AccountMenu({ me }: { me: Me | undefined }) {
  const menuId = useId()

  return (
    <>
      <button
        type="button"
        popoverTarget={menuId}
        className="flex min-w-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 font-medium hover:bg-slate-700"
      >
        <span className="truncate">{me?.fullName ?? 'Hesabım'}</span>
        <span aria-hidden="true">▾</span>
      </button>

      {/* An open popover is placed relative to the page, not to the button. The "right" value is the
          edge of the centered page content (max-w-6xl), or 1rem on a small screen.
          onClick: a click on any item also closes the menu, because the page doesn't reload. */}
      <div
        id={menuId}
        popover="auto"
        onClick={(event) => event.currentTarget.hidePopover()}
        className="absolute top-16 right-[max(1rem,calc(50%-35rem))] left-auto w-52 rounded-xl border border-slate-700 bg-slate-800 p-2 text-sm text-slate-100 shadow-lg"
      >
        {me?.roles.includes('Seller') && (
          <Link to="/me/auctions" className={itemClass}>
            İlanlarım
          </Link>
        )}
        <Link to="/me/watchlist" className={itemClass}>
          Takip ettiklerim
        </Link>
        <button type="button" onClick={() => logout()} className={itemClass}>
          Çıkış
        </button>
      </div>
    </>
  )
}
