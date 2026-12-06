import { Suspense, useState } from 'react'
import { ChartColumn, Bell, Coffee, CreditCard, LayoutDashboard, LogOut, Menu, Package, QrCode, ReceiptText, Star, Tags, Users } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import BrewLoader from '../fx/BrewLoader'
import NotificationBell from './NotificationBell'

const LINKS = [
  ['/admin', 'Dashboard', LayoutDashboard], ['/admin/orders', 'Orders', ReceiptText], ['/admin/products', 'Products', Package],
  ['/admin/categories', 'Categories', Tags], ['/admin/tables', 'Tables & QR Codes', QrCode], ['/admin/payments', 'Payments', CreditCard],
  ['/admin/customers', 'Customers', Users], ['/admin/reviews', 'Reviews', Star], ['/admin/notifications', 'Notifications', Bell],
  ['/admin/analytics', 'Analytics', ChartColumn],
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const [wide, setWide] = useState(() => window.innerWidth >= 1024)
  const item = 'flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-all hover:translate-x-1 hover:bg-roast'
  return (
    <div className="flex min-h-dvh">
      <aside className={`no-print sticky top-0 flex h-dvh shrink-0 flex-col gap-1 overflow-y-auto bg-chocolate p-2 text-cream transition-all ${wide ? 'w-56' : 'w-16'}`}>
        <button type="button" onClick={() => setWide((w) => !w)} aria-label="Toggle sidebar" aria-expanded={wide} className={item}><Menu className="size-5 shrink-0" />{wide && 'Collapse'}</button>
        {LINKS.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/admin'} title={label} onClick={() => window.innerWidth < 768 && setWide(false)}
            className={({ isActive }) => `${item} ${isActive ? 'bg-accent' : ''}`}>
            <Icon className="size-5 shrink-0" />{wide ? <span>{label}</span> : <span className="sr-only">{label}</span>}
          </NavLink>
        ))}
        <button type="button" onClick={logout} className={`${item} mt-auto`}><LogOut className="size-5 shrink-0" />{wide ? 'Logout' : <span className="sr-only">Logout</span>}</button>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="no-print flex items-center justify-between gap-3 border-b border-beige px-4 py-3">
          <p className="flex items-center gap-2 font-display font-bold"><Coffee className="size-5 text-accent" /> Admin</p>
          <div className="flex items-center gap-3"><span className="hidden text-sm sm:inline">{user.email}</span><NotificationBell to="/admin/notifications" /></div>
        </header>
        <Suspense fallback={<BrewLoader />}><div key={pathname} className="page-enter"><Outlet /></div></Suspense>
      </div>
    </div>
  )
}
