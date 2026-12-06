import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { afterLogin } from '../utils/redirect'

// Login and register. Once signed in, this sends the user onward.
export default function GuestRoute() {
  const { user } = useAuth()
  const { search, state } = useLocation()
  return user ? <Navigate to={afterLogin(user.role, search, state?.from)} replace /> : <Outlet />
}
