import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuthStore } from '../../../stores/authStore'

// Wraps /login and /register. Someone who is already logged in is sent on. This is also what
// happens right after a successful login: the session appears, this renders again and redirects.
export function GuestOnly() {
  const isLoggedIn = useAuthStore((state) => state.session !== null)
  const location = useLocation()

  if (!isLoggedIn) {
    return <Outlet />
  }

  // "from" is set by the link in the menu. It is kept in the browser's history, not in the URL:
  // from a URL (?returnTo=...) an attacker could send people to their own site after login.
  const from = (location.state as { from?: string } | null)?.from

  // replace: "back" should not return to the login page.
  return <Navigate to={from ?? '/'} replace />
}
