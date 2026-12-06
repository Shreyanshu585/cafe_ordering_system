import { useState } from 'react'
import { CircleCheck } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import * as orderApi from '../../api/orderApi'
import * as paymentApi from '../../api/paymentApi'
import * as reviewApi from '../../api/reviewApi'
import Async from '../../components/common/Async'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Page from '../../components/common/Page'
import StatusBadge from '../../components/common/StatusBadge'
import BrewScene from '../../components/customer/BrewScene'
import OrderTimeline from '../../components/customer/OrderTimeline'
import Confetti from '../../components/fx/Confetti'
import PayOptions, { paymentBody } from '../../components/customer/PayOptions'
import ReviewForm from '../../components/customer/ReviewForm'
import useAction from '../../hooks/useAction'
import useFetch from '../../hooks/useFetch'
import { formatDateTime, formatPrice } from '../../utils/format'
import { canCancel, isFinished, paymentFor } from '../../utils/orders'

export default function OrderPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const [done, setDone] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [pay, setPay] = useState({ method: 'CASH', result: '' })
  const { busy, run } = useAction()

  const state = useFetch(async () => {
    const [order, payments, reviews] = await Promise.all([
      orderApi.getOrder(id),
      paymentApi.getMyPayments().catch(() => null),
      reviewApi.getMyReviews().catch(() => null),
    ])
    const payment = paymentFor(payments, order.id)
    // Stop polling once nothing can change any more.
    setDone(order.status === 'CANCELLED' || (isFinished(order.status) && payment?.paymentStatus === 'SUCCESS'))
    return { order, payment, payments, reviews }
  }, { key: id, interval: done ? 0 : 8000 })

  const act = (key, call, message) => run(key, async () => { await call(); await state.reload() }, message)

  return (
    <Page title={`Order #${id}`} actions={<Link to="/orders" className="font-semibold text-accent-dark underline">My orders</Link>}>
      <Async {...state} onRetry={state.reload}>
        {({ order, payment, payments, reviews }) => {
          const needsPayment = payments && order.status !== 'CANCELLED' && (!payment || payment.paymentStatus === 'FAILED')
          const reviewed = reviews?.some((r) => r.orderId === order.id)
          const canReview = order.status === 'COMPLETED' && payment?.paymentStatus === 'SUCCESS' && reviews && !reviewed
          return (
            <div className="space-y-4">
              {params.get('placed') && <p className="flex items-center gap-2 rounded-xl bg-emerald-100 p-4 font-semibold text-emerald-900"><CircleCheck /> Your order has been placed.</p>}
              {state.error && <p className="text-sm text-red-800">Could not refresh. Showing the last known status.</p>}
              {params.get('placed') && <Confetti />}
              <Card>
                <BrewScene status={order.status} />
                <OrderTimeline status={order.status} />
                {order.status === 'PREPARING' && order.estimatedReadyAt && <p className="mt-4 text-center font-medium">Expected ready: {formatDateTime(order.estimatedReadyAt)}</p>}
              </Card>
              <Card>
                <dl className="mb-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div><dt className="text-coffee">Table</dt><dd className="font-semibold">{order.tableNumber ?? 'Not recorded'}</dd></div>
                  <div><dt className="text-coffee">Date</dt><dd className="font-semibold">{formatDateTime(order.orderDate)}</dd></div>
                  <div><dt className="text-coffee">Order status</dt><dd><StatusBadge status={order.status} /></dd></div>
                  <div><dt className="text-coffee">Payment</dt><dd>{payments ? <><StatusBadge status={payment?.paymentStatus} /> {payment?.paymentMethod}</> : 'Unavailable'}</dd></div>
                </dl>
                <ul className="space-y-2 border-t border-beige pt-3">
                  {order.items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.quantity} × {i.productName}</span><span>{formatPrice(i.subtotal)}</span></li>)}
                </ul>
                <p className="mt-3 flex justify-between border-t border-beige pt-3 text-lg font-bold"><span>Total</span><span>{formatPrice(order.totalAmount)}</span></p>
              </Card>
              {needsPayment && (
                <Card className="space-y-3">
                  <PayOptions value={pay} onChange={setPay} />
                  <Button loading={busy === 'pay'} disabled={pay.method !== 'CASH' && !pay.result} onClick={() => act('pay', () => paymentApi.createPayment(paymentBody(order.id, pay)), 'Payment recorded')}>Submit payment</Button>
                </Card>
              )}
              {order.status === 'READY' && <Button loading={busy === 'pickup'} onClick={() => act('pickup', () => orderApi.confirmPickup(order.id), 'Enjoy your order!')}>I have received my order</Button>}
              {canCancel(order.status) && <Button variant="danger" onClick={() => setConfirming(true)}>Cancel order</Button>}
              {canReview && (
                <Card>
                  <h2 className="mb-3 text-xl font-semibold">Rate this order</h2>
                  <ReviewForm busy={busy === 'review'} onSubmit={(body) => act('review', () => reviewApi.createReview({ ...body, orderId: order.id }), 'Thank you for your review')} />
                </Card>
              )}
              {reviewed && <p className="text-coffee">You reviewed this order. <Link to="/reviews" className="underline">View your reviews</Link></p>}
              <ConfirmDialog open={confirming} title="Cancel this order?" message="This cannot be undone. If you already paid, ask staff about a refund." confirmLabel="Cancel order" loading={busy === 'cancel'}
                onCancel={() => setConfirming(false)}
                onConfirm={async () => { await act('cancel', () => orderApi.cancelOrder(order.id), 'Order cancelled'); setConfirming(false) }} />
            </div>
          )
        }}
      </Async>
    </Page>
  )
}
