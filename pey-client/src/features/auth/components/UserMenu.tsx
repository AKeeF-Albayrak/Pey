import { Plus } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { useAuthStore } from '../../../stores/authStore'
import { NotificationBell } from '../../notifications/components/NotificationBell'
import { useMe } from '../api/useMe'
import { AccountMenu } from './AccountMenu'

export function UserMenu() {
  const isLoggedIn = useAuthStore((state) => state.session !== null)
  const { data: me } = useMe()
  const location = useLocation()

  // Where to return after login: the page that is open now.
  const state = { from: location.pathname + location.search }

  return (
    <div className="flex min-w-0 items-center gap-2 text-sm">
      {/* For a visitor this leads to the login page first (RequireLogin). */}
      <Link to="/sell" className={`max-sm:px-3 ${buttonStyles.primary}`}>
        <Plus className="size-4 max-sm:hidden" />
        İlan ver
      </Link>
      {isLoggedIn ? (
        <>
          <NotificationBell />
          <AccountMenu me={me} />
        </>
      ) : (
        <>
          <Link to="/login" state={state} className={`max-sm:px-3 ${buttonStyles.secondary}`}>
            Giriş
          </Link>
          <Link to="/register" state={state} className={`max-sm:px-3 ${buttonStyles.secondary}`}>
            Kayıt ol
          </Link>
        </>
      )}
    </div>
  )
}
