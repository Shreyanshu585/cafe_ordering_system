import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/format'
import Button from '../common/Button'
import SmartImage from '../common/SmartImage'
import { flyToCart } from '../fx/flyToCart'
import { tiltHandlers } from '../fx/tilt'
import QuantityControl from './QuantityControl'

export default function ProductCard({ product, categoryName, canOrder }) {
  const { quantityOf, add, setQuantity, busy } = useCart()
  const quantity = quantityOf(product.id)

  async function addToCart(event) {
    // The button is replaced by the quantity control, so keep the card as a fallback start point.
    const button = event.currentTarget
    const card = button.closest('article')
    if (await add(product.id)) flyToCart(button.isConnected ? button : card)
  }

  return (
    <article {...tiltHandlers} className="tilt group flex h-full flex-col overflow-hidden rounded-2xl border border-beige bg-white shadow-card">
      <Link to={`/products/${product.id}`} className="relative block overflow-hidden" aria-label={`View ${product.name}`}>
        <SmartImage src={product.imageURL} alt={product.name} className="h-44 w-full transition duration-500 group-hover:scale-110" />
        {categoryName && <span className="absolute left-3 top-3 rounded-full bg-cream/90 px-3 py-0.5 text-xs font-semibold text-roast">{categoryName}</span>}
        {!product.available && <span className="absolute inset-0 grid place-items-center bg-chocolate/55 text-sm font-bold uppercase tracking-wide text-white">Sold out</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-lg font-bold"><Link to={`/products/${product.id}`} className="hover:text-accent-dark">{product.name}</Link></h3>
        <p className="line-clamp-2 text-sm text-coffee">{product.description || 'Freshly made, just for you.'}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-lg font-bold">{formatPrice(product.price)}</span>
          {quantity > 0
            ? <QuantityControl label={product.name} value={quantity} disabled={busy !== null || !canOrder} onChange={(q) => setQuantity(product.id, q)} />
            : <Button disabled={!canOrder || !product.available || busy !== null} loading={busy === product.id} onClick={addToCart}><Plus className="size-4" />Add</Button>}
        </div>
      </div>
    </article>
  )
}
