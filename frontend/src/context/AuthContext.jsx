import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import * as authApi from '../api/authApi'
import { clearAuth, isExpired, readAuth, saveAuth, tokenExpiry } from '../utils/token'

const AuthContext = createContext(null)

function storedUser() {
  const auth = readAuth()
  if (auth?.token && !isExpired(auth.token)) return auth
  clearAuth()
  return null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(storedUser)

  const start = useCallback(({ token, userId, name, email, role }) => {
    const auth = { token, userId, name, email, role }
    saveAuth(auth)
    setUser(auth)
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    setUser(null)
  }, [])

  const login = useCallback(async (form) => start(await authApi.login(form)), [start])
  const register = useCallback(async (form) => start(await authApi.register(form)), [start])

  // The interceptor reports a rejected or expired token; other tabs report login/logout.
  useEffect(() => {
    const expired = () => {
      setUser(null)
      toast.error('Your session expired. Please sign in again.', { id: 'expired' })
    }
    const sync = () => setUser(storedUser())
    window.addEventListener('auth:expired', expired)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('auth:expired', expired)
      window.removeEventListener('storage', sync)
    }
  }, [])

  // Check the stored token with the backend, and sign out when it runs out.
  useEffect(() => {
    if (!user?.token) return undefined
    authApi.validate().catch(() => {}) // a 401 is handled by the interceptor
    const timer = setTimeout(() => {
      clearAuth()
      window.dispatchEvent(new Event('auth:expired'))
    }, Math.max(tokenExpiry(user.token) - Date.now(), 0))
    return () => clearTimeout(timer)
  }, [user?.token])

  const value = useMemo(
    () => ({ user, isAdmin: user?.role === 'ADMIN', login, register, logout }),
    [user, login, register, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
