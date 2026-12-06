import { Coffee } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CAFE } from '../../utils/cafe'

export default function Footer() {
  return (
    <footer className="mt-10 bg-chocolate text-latte">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 font-display text-lg font-bold text-cream"><Coffee className="size-5 text-accent" />{CAFE.name}</p>
          <p className="mt-2 max-w-xs text-sm">Scan the QR code on your table, order and relax.</p>
        </div>
        <nav aria-label="Footer" className="text-sm">
          <p className="mb-2 font-semibold text-cream">Explore</p>
          <ul className="space-y-1"><li><Link to="/menu" className="hover:text-white">Menu</Link></li><li><Link to="/orders" className="hover:text-white">My orders</Link></li></ul>
        </nav>
        <p className="text-sm">{[CAFE.address, CAFE.phone, CAFE.email, CAFE.hours].filter(Boolean).join(' · ')}</p>
      </div>
      <p className="border-t border-roast py-4 text-center text-xs">© {new Date().getFullYear()} {CAFE.name}</p>
    </footer>
  )
}
