import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Navigate, useNavigate } from 'react-router-dom'
import * as orderApi from '../../api/orderApi'
import * as paymentApi from '../../api/paymentApi'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Page from '../../components/common/Page'
import BrewLoader from '../../components/fx/BrewLoader'
import PayOptions, { paymentBody } from '../../components/customer/PayOptions'
import TableBanner from '../../components/customer/TableBanner'
import { useCart } from '../../context/CartContext'
import { useTableSession } from '../../context/TableSessionContext'
import { friendlyError } from '../../utils/errors'
import { formatPrice } from '../../utils/format'

export default function CheckoutPage() {
  const { cart, loading, refresh } = useCart()
  const { session, status, verify } = useTableSession()
  const navigate = useNavigate()
  const [pay, setPay] = useState({ method: 'CASH', result: '' })
  const [busy, setBusy] = useState(false)
  const placed = useRef(false)

  if (loading || status === 'loading') return <BrewLoader />
  if (!placed.current && cart.items.length === 0) return <Navigate to="/cart" replace />

  async function place() {
    setBusy(true)
    const current = await verify()
    if (!current) {
      toast.error('We could not confirm your table session. Try again or scan the QR code.')
      return setBusy(false)
    }
    let order
    try {
      order = await orderApi.placeOrder(current.tableId)
    } catch (error) {
      // The order may or may not exist; send the customer to check before retrying.
      toast.error(`${friendlyError(error)} Check My Orders before trying again.`)
      await refresh()
      return setBusy(false)
    }
    placed.current = true
    try {
      const payment = await paymentApi.createPayment(paymentBody(order.id, pay))
      if (payment.paymentStatus === 'FAILED') toast.error('Demo payment failed. You can retry from the order page.')
    } catch {
      toast.error('Order placed, but payment was not recorded. Retry it from the order page.')
    }
    await refresh()
    navigate(`/orders/${order.id}?placed=1`, { replace: true })
  }

  const needsResult = pay.method !== 'CASH' && !pay.result
  return (
    <Page title="Checkout">
      <TableBanner />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-xl font-semibold">Order summary</h2>
          <ul className="space-y-2">
            {cart.items.map((i) => <li key={i.productId} className="flex justify-between gap-3"><span>{i.quantity} × {i.productName}</span><span>{formatPrice(i.subtotal)}</span></li>)}
          </ul>
          <p className="mt-4 flex justify-between border-t border-beige pt-3 text-lg font-bold"><span>Total</span><span>{formatPrice(cart.totalAmount)}</span></p>
          {session && <p className="mt-3 text-sm text-coffee">Table {session.tableNumber}, session #{session.sessionId} ({session.status})</p>}
        </Card>
        <Card className="space-y-4">
          <PayOptions value={pay} onChange={setPay} />
          <Button className="w-full" loading={busy} disabled={!session || needsResult} onClick={place}>Place order</Button>
        </Card>
      </div>
    </Page>
  )
}
