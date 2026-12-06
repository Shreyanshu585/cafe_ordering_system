import { ArrowRight, Clock, Coffee, Mail, MapPin, Phone, QrCode, ReceiptText, Smile, Sparkles, UtensilsCrossed } from 'lucide-react'
import { Link } from 'react-router-dom'
import * as categoryApi from '../../api/categoryApi'
import * as menuApi from '../../api/menuApi'
import * as reviewApi from '../../api/reviewApi'
import SmartImage from '../../components/common/SmartImage'
import Skeleton from '../../components/common/Skeleton'
import Stars from '../../components/common/Stars'
import Cup3D from '../../components/fx/Cup3D'
import FloatingBeans from '../../components/fx/FloatingBeans'
import Reveal from '../../components/fx/Reveal'
import { tiltHandlers } from '../../components/fx/tilt'
import { useAuth } from '../../context/AuthContext'
import useFetch from '../../hooks/useFetch'
import { CAFE } from '../../utils/cafe'
import { formatPrice } from '../../utils/format'

const STEPS = [
  [QrCode, 'Scan', 'Scan the QR code on your table.'],
  [UtensilsCrossed, 'Choose', 'Pick your favourites from the menu.'],
  [ReceiptText, 'Track', 'Watch your order being prepared.'],
  [Smile, 'Enjoy', 'Relax and enjoy it fresh.'],
]
const RIBBON = ['Freshly brewed', 'Order from your table', 'Warm bakes', 'Track every step', 'Made with care']

export default function HomePage() {
  const { user } = useAuth()
  const menu = useFetch(menuApi.getPublicMenu)
  const rating = useFetch(reviewApi.getAverageRating)
  // Categories need a login in this backend.
  const categories = useFetch(() => (user ? categoryApi.getActiveCategories() : Promise.resolve([])), { key: user?.email ?? '' })
  const featured = (menu.data ?? []).filter((i) => i.available && i.active).slice(0, 8)
  const contacts = [[MapPin, CAFE.address], [Phone, CAFE.phone], [Mail, CAFE.email], [Clock, CAFE.hours]].filter(([, v]) => v)

  return (
    <>
      <section className="aurora relative overflow-hidden text-cream"
        style={CAFE.heroImage ? { backgroundImage: `linear-gradient(rgb(38 24 15 / .78), rgb(38 24 15 / .78)), url(${CAFE.heroImage})`, backgroundSize: 'cover' } : undefined}>
        <FloatingBeans />
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 py-14 md:grid-cols-2 md:py-24">
          <div>
            <p className="rise inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-latte"><Sparkles className="size-4" /> Scan · Order · Relax</p>
            <h1 className="rise mt-5 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl" style={{ '--d': '.12s' }}>Freshly brewed,<br /><span className="shine-text">right at your table.</span></h1>
            <p className="rise mt-5 max-w-md text-latte" style={{ '--d': '.24s' }}>{CAFE.about}</p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ '--d': '.36s' }}>
              <Link to="/menu" className="btn-shine inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent px-7 font-semibold text-white transition hover:bg-accent-dark">Explore Menu <ArrowRight className="size-5" /></Link>
              {!user && <Link to="/register" className="inline-flex min-h-12 items-center rounded-xl border border-white/30 px-7 font-semibold transition hover:bg-white/10">Create an account</Link>}
            </div>
          </div>
          <div className="rise flex justify-center" style={{ '--d': '.2s' }}><Cup3D className="scale-90 sm:scale-100 lg:scale-110" /></div>
        </div>
      </section>

      <div className="marquee bg-accent py-3 font-display font-bold text-white" aria-hidden="true">
        <div>{[0, 1].map((copy) => <span key={copy} className="flex">{[...RIBBON, ...RIBBON].map((word, i) => <span key={i} className="mx-6 inline-flex items-center gap-3"><Coffee className="size-4" />{word}</span>)}</span>)}</div>
      </div>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14">
        {categories.data?.length > 0 && (
          <Reveal>
            <h2 className="mb-5 text-3xl font-bold">Popular categories</h2>
            <div className="flex flex-wrap gap-3">
              {categories.data.map((c) => <Link key={c.id} to={`/menu?category=${c.id}`} className="rounded-full border border-latte bg-white px-5 py-2 font-semibold transition hover:-translate-y-1 hover:bg-roast hover:text-cream">{c.name}</Link>)}
            </div>
          </Reveal>
        )}

        {(menu.loading || featured.length > 0) && (
          <section>
            <Reveal><h2 className="text-3xl font-bold">Today's favourites</h2><p className="mb-6 mt-1 text-coffee">A little taste of what's on the menu.</p></Reveal>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {menu.loading
                ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-[3/4] w-full" />)
                : featured.map((item, i) => (
                  <Reveal key={item.menuItemId} delay={(i % 4) * 0.1}>
                    <Link {...tiltHandlers} to={`/products/${item.productId}`} className="tilt group block h-full overflow-hidden rounded-2xl border border-beige bg-white shadow-card">
                      <div className="overflow-hidden"><SmartImage src={item.imageURL} alt={item.productName} className="aspect-square w-full transition duration-500 group-hover:scale-110" /></div>
                      <div className="p-4"><h3 className="font-bold">{item.productName}</h3><p className="mt-1 font-semibold text-accent-dark">{formatPrice(item.price)}</p></div>
                    </Link>
                  </Reveal>
                ))}
            </div>
          </section>
        )}

        <section>
          <Reveal><h2 className="mb-8 text-center text-3xl font-bold">How it works</h2></Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([Icon, title, text], i) => (
              <Reveal key={title} delay={i * 0.12}>
                <div {...tiltHandlers} className="tilt group h-full rounded-2xl border border-beige bg-white p-6 text-center shadow-card">
                  <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-roast text-cream transition duration-500 group-hover:rotate-[360deg] group-hover:bg-accent"><Icon className="size-7" /></span>
                  <p className="mt-3 text-xs font-bold text-accent-dark">STEP {i + 1}</p>
                  <h3 className="mt-1 text-xl font-bold">{title}</h3>
                  <p className="mt-1 text-sm text-coffee">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {rating.data > 0 && (
          <Reveal className="rounded-3xl bg-beige p-8 text-center">
            <h2 className="text-3xl font-bold">Loved by our guests</h2>
            <div className="mt-3 flex items-center justify-center gap-3"><Stars value={rating.data} /><span className="font-semibold">{rating.data.toFixed(1)} out of 5</span></div>
          </Reveal>
        )}

        {contacts.length > 0 && (
          <Reveal>
            <h2 className="mb-3 text-3xl font-bold">Visit us</h2>
            <ul className="space-y-2">{contacts.map(([Icon, value]) => <li key={value} className="flex items-center gap-3"><Icon className="size-5 text-accent" />{value}</li>)}</ul>
          </Reveal>
        )}
      </div>
    </>
  )
}
