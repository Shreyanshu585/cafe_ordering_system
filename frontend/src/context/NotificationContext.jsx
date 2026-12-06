import { createContext, useContext } from 'react'
import * as notificationApi from '../api/notificationApi'
import useAction from '../hooks/useAction'
import useFetch from '../hooks/useFetch'
import { useAuth } from './AuthContext'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  // Polling: the backend has no WebSocket or push.
  const { data, error, loading, reload } = useFetch(
    () => (user ? notificationApi.getNotifications() : Promise.resolve([])),
    { key: user?.email ?? '', interval: user ? 20000 : 0 },
  )
  const { run } = useAction()
  const items = user ? data ?? [] : []
  const change = (key, call) => run(key, async () => { await call(); await reload() })

  const value = {
    items, error, loading, reload,
    unread: items.filter((n) => !n.isRead).length,
    markRead: (id) => change(id, () => notificationApi.markRead(id)),
    markAllRead: () => change('all', notificationApi.markAllRead),
    remove: (id) => change(id, () => notificationApi.deleteNotification(id)),
  }
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export const useNotifications = () => useContext(NotificationContext)
