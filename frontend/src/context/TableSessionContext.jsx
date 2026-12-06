import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import * as tableApi from '../api/tableApi'
import { friendlyError } from '../utils/errors'
import { useAuth } from './AuthContext'

const TableContext = createContext(null)
const KEY = 'cafe.table'
const OCCUPIED = 'This table is currently occupied. Please contact cafe staff.'

// Only the table id is remembered. The backend decides whether a session exists.
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
const remember = (value) => localStorage.setItem(KEY, JSON.stringify(value))
const forget = () => localStorage.removeItem(KEY)

function startError(error) {
  const status = error.response?.status
  if (status === 409) return OCCUPIED
  if (status === 404) return 'This table was not found. Please contact cafe staff.'
  if (status === 403 || status === 500) return 'We could not open this table. It may be occupied. Please contact cafe staff.'
  return friendlyError(error)
}

export function TableSessionProvider({ children }) {
  const { user, isAdmin, logout } = useAuth()
  const email = user && !isAdmin ? user.email : null
  const [session, setSession] = useState(null)
  const [status, setStatus] = useState('idle') // idle | loading | ready | error
  const [message, setMessage] = useState('')
  const pending = useRef(new Map()) // one request per user and table

  // Reuse the active session; start one only when asked to and none exists.
  const open = useCallback((tableId, { start }) => {
    const key = `${email}:${tableId}:${start}`
    if (pending.current.has(key)) return pending.current.get(key)
    const task = (async () => {
      setStatus('loading')
      try {
        let found
        try {
          found = await tableApi.getActiveSession(tableId)
        } catch (error) {
          if (!error.response || error.response.status === 401) throw error
          if (!start) { forget(); setSession(null); setStatus('idle'); return null }
          found = await tableApi.startSession(tableId)
        }
        remember({ email, tableId: found.tableId })
        setSession(found)
        setStatus('ready')
        return found
      } catch (error) {
        setSession(null)
        setMessage(startError(error))
        setStatus('error')
        return null
      } finally {
        pending.current.delete(key)
      }
    })()
    pending.current.set(key, task)
    return task
  }, [email])

  // Recover after a refresh or after reopening the browser.
  useEffect(() => {
    setSession(null)
    setStatus('idle')
    const saved = read()
    const fromLink = new URLSearchParams(window.location.search).has('table')
    if (email && saved?.email === email && !fromLink) open(saved.tableId, { start: false })
  }, [email, open])

  const value = {
    session, status, message,
    scan: (tableId) => open(tableId, { start: true }),
    verify: () => (session ? open(session.tableId, { start: false }) : Promise.resolve(null)),
    signOut: () => { forget(); logout() },
  }
  return <TableContext.Provider value={value}>{children}</TableContext.Provider>
}

export const useTableSession = () => useContext(TableContext)
