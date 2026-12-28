import { Link, useLocation } from 'react-router'
import { logout } from '../../../shared/api/session'
import { useAuthStore } from '../../../stores/authStore'
import { useMe } from '../api/useMe'

const GUEST_PAGES = ['/login', '/register']

export function UserMenu() {
  const isLoggedIn = useAuthStore((state) => state.session !== null)
  const { data: me } = useMe()
  const location = useLocation()

  if (isLoggedIn) {
    return (
      <div className="flex min-w-0 items-center gap-4 text-sm">
        <span className="truncate">{me?.fullName}</span>
        <Link to="/sell" className="shrink-0 rounded-lg bg-cyan-400 px-4 py-2 font-medium text-slate-900 hover:bg-cyan-300">
          İlan ver
        </Link>
        <button
          type="button"
          onClick={() => logout()}
          className="shrink-0 cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 font-medium hover:bg-slate-700"
        >
          Çıkış
        </button>
      </div>
    )
  }

  // Where to return after login: this page, or when we are already on a login page, the one before it.
  const state = GUEST_PAGES.includes(location.pathname)
    ? location.state
    : { from: location.pathname + location.search }

  return (
    <div className="flex items-center gap-2 text-sm font-medium">
      {/* Leads to the login page first (RequireLogin). Hidden on phones, where there is no room. */}
      <Link to="/sell" className="hidden rounded-lg px-4 py-2 hover:bg-slate-800 sm:block">
        İlan ver
      </Link>
      <Link to="/login" state={state} className="rounded-lg px-4 py-2 hover:bg-slate-800">
        Giriş
      </Link>
      <Link to="/register" state={state} className="rounded-lg bg-cyan-400 px-4 py-2 text-slate-900 hover:bg-cyan-300">
        Kayıt ol
      </Link>
    </div>
  )
}
