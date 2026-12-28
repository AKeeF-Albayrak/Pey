import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuthStore } from '../../../stores/authStore'

// The opposite of GuestOnly: wraps pages that need an account. After login GuestOnly reads "from"
// and brings the visitor back here.
// This only keeps the screens tidy. The real protection is in the API, which checks every request.
export function RequireLogin() {
  const isLoggedIn = useAuthStore((state) => state.session !== null)
  const location = useLocation()

  if (isLoggedIn) {
    return <Outlet />
  }

  return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
}
