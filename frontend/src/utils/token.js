const KEY = 'cafe.auth'

export function readAuth() {
  try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
}
export function saveAuth(auth) { localStorage.setItem(KEY, JSON.stringify(auth)) }
export function clearAuth() { localStorage.removeItem(KEY) }

// Reads the expiry only (milliseconds, 0 if unreadable).
// The backend is what verifies the signature.
export function tokenExpiry(token) {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return (JSON.parse(atob(part)).exp ?? 0) * 1000
  } catch {
    return 0
  }
}

export const isExpired = (token) => tokenExpiry(token) <= Date.now()
