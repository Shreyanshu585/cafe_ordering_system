import { ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import Page from '../../components/common/Page'
import Skeleton from '../../components/common/Skeleton'
import QuantityControl from '../../components/customer/QuantityControl'
import TableBanner from '../../components/customer/TableBanner'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/format'

const menuLink = <Link to="/menu" className="font-semibold text-accent-dark underline">Browse the menu</Link>

export default function CartPage() {
  const { cart, loading, error, busy, refresh, setQuantity, remove, clear } = useCart()
  if (loading) return <Page title="Your cart"><Skeleton className="h-40 w-full" /></Page>
  if (error) return <ErrorState message="Your cart could not be loaded." onRetry={refresh} />
  if (cart.items.length === 0) return <EmptyState icon={ShoppingBag} title="Your cart is empty" action={menuLink} />

  return (
    <Page title="Your cart" actions={<Button variant="secondary" disabled={busy !== null} onClick={clear}>Clear cart</Button>}>
      <TableBanner />
      <ul className="space-y-3">
        {cart.items.map((item) => (
          <li key={item.productId}>
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">{item.productName}</h2>
                <p className="text-sm text-coffee">{formatPrice(item.price)} each</p>
              </div>
              <div className="flex items-center gap-3">
                <QuantityControl label={item.productName} value={item.quantity} disabled={busy !== null} onChange={(q) => setQuantity(item.productId, q)} />
                <span className="w-20 text-right font-semibold">{formatPrice(item.subtotal)}</span>
                <button type="button" aria-label={`Remove ${item.productName}`} disabled={busy !== null} onClick={() => remove(item.productId)} className="rounded-full p-2 text-red-800 hover:bg-red-50"><Trash2 className="size-5" /></button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <Card className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xl font-bold">Total {formatPrice(cart.totalAmount)}</p>
        <Link to="/checkout" className="inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-semibold text-white hover:bg-accent-dark">Proceed to checkout</Link>
      </Card>
    </Page>
  )
}
