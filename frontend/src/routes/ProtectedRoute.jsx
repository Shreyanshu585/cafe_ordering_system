import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { readTableId } from '../utils/redirect'

// Customer-only pages. UI guard only: the backend enforces access on every request.
export default function ProtectedRoute() {
  const { user, isAdmin } = useAuth()
  const { pathname, search } = useLocation()
  if (user) return isAdmin ? <Navigate to="/admin" replace /> : <Outlet />
  const tableId = readTableId(search)
  return <Navigate to={tableId ? `/login?table=${tableId}` : '/login'} replace state={{ from: pathname + search }} />
}
