import { Coffee, House, LogOut, ReceiptText, ShoppingBag, Star, UtensilsCrossed } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useTableSession } from '../../context/TableSessionContext'
import { CAFE } from '../../utils/cafe'
import NotificationBell from './NotificationBell'

const linkClass = ({ isActive }) => `rounded-lg px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-roast text-cream' : 'text-roast hover:bg-beige'}`

export default function Navbar() {
  const { user, isAdmin } = useAuth()
  const { signOut } = useTableSession()
  const { count } = useCart()
  const links = isAdmin
    ? [['/', 'Home', House], ['/admin', 'Admin', ReceiptText]]
    : [['/', 'Home', House], ['/menu', 'Menu', UtensilsCrossed], ...(user ? [['/orders', 'Orders', ReceiptText], ['/reviews', 'Reviews', Star]] : [])]

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-beige bg-cream/90 backdrop-blur">
        <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="group flex items-center gap-2 font-display text-lg font-bold"><span className="grid size-9 place-items-center rounded-xl bg-roast text-cream transition duration-500 group-hover:rotate-[360deg]"><Coffee className="size-5" /></span> {CAFE.name}</Link>
          <div className="hidden gap-1 md:flex">
            {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={linkClass}>{label}</NavLink>)}
          </div>
          <div className="flex items-center gap-1">
            {user && !isAdmin && (
              <>
                <NotificationBell />
                <Link to="/cart" data-cart aria-label={`Cart, ${count} items`} className="relative rounded-full p-2 hover:bg-beige">
                  <ShoppingBag className="size-5" />
                  {count > 0 && <span key={count} className="pop absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-white">{count}</span>}
                </Link>
              </>
            )}
            {user
              ? <button type="button" onClick={signOut} aria-label={`Sign out ${user.name}`} className="rounded-full p-2 hover:bg-beige"><LogOut className="size-5" /></button>
              : <NavLink to="/login" className={linkClass}>Sign in</NavLink>}
          </div>
        </nav>
      </header>
      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-beige bg-white py-2 md:hidden">
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center px-3 text-xs ${isActive ? 'font-semibold text-accent-dark' : 'text-coffee'}`}>
            <Icon className="size-5" />{label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
