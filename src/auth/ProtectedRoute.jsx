import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getAdminKey } from '../api/client.js'

/** Renders child routes or redirects to login when no admin key. */
export default function ProtectedRoute() {
  const location = useLocation()
  const key = getAdminKey()
  if (!key) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
