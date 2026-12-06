import { BellOff, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Async from '../components/common/Async'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import EmptyState from '../components/common/EmptyState'
import Page from '../components/common/Page'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { formatDateTime } from '../utils/format'

export default function NotificationsPage() {
  const { isAdmin } = useAuth()
  const { items, error, loading, reload, unread, markRead, markAllRead, remove } = useNotifications()
  return (
    <Page title="Notifications" actions={
      <div className="flex gap-2"><Button variant="secondary" onClick={reload}>Refresh</Button><Button disabled={!unread} onClick={markAllRead}>Mark all read</Button></div>
    }>
      <Async loading={loading} error={error} data={error && !items.length ? undefined : items} onRetry={reload}>
        {(list) => list.length === 0 ? <EmptyState icon={BellOff} title="No notifications" /> : (
          <ul className="space-y-3">
            {list.map((n) => (
              <li key={n.id}>
                <Card className={n.isRead ? 'opacity-70' : 'border-l-4 border-accent'}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold">{n.title}</h2>
                      <p>{n.message}</p>
                      <p className="mt-1 text-sm text-coffee">{formatDateTime(n.createdAt)}</p>
                    </div>
                    <button type="button" aria-label="Delete notification" onClick={() => remove(n.id)} className="rounded-full p-2 hover:bg-beige"><Trash2 className="size-5" /></button>
                  </div>
                  <div className="mt-2 flex gap-4 text-sm font-semibold text-accent-dark">
                    {n.referenceId && !isAdmin && <Link to={`/orders/${n.referenceId}`} onClick={() => !n.isRead && markRead(n.id)} className="underline">View order</Link>}
                    {!n.isRead && <button type="button" onClick={() => markRead(n.id)} className="underline">Mark read</button>}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Async>
    </Page>
  )
}
