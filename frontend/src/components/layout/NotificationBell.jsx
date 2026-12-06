import { useState } from 'react'
import { Bell } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useNotifications } from '../../context/NotificationContext'

export default function NotificationBell({ to = '/notifications' }) {
  const { items, unread, markRead } = useNotifications()
  const [open, setOpen] = useState(false)
  return (
    <div className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`Notifications, ${unread} unread`} className="relative rounded-full p-2 hover:bg-beige">
        <Bell className="size-5" />
        {unread > 0 && <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-72 rounded-2xl bg-white p-2 text-chocolate shadow-xl ring-1 ring-beige">
          {items.length === 0 && <p className="p-3 text-sm">No notifications</p>}
          {items.slice(0, 5).map((n) => (
            <button key={n.id} type="button" onClick={() => !n.isRead && markRead(n.id)} className={`block w-full rounded-xl p-3 text-left text-sm hover:bg-beige ${n.isRead ? 'text-coffee' : 'font-semibold'}`}>
              {n.title}<span className="block font-normal">{n.message}</span>
            </button>
          ))}
          <Link to={to} onClick={() => setOpen(false)} className="block p-3 text-center text-sm font-semibold text-accent-dark">See all</Link>
        </div>
      )}
    </div>
  )
}
