import { useState } from 'react'
import { ReceiptText } from 'lucide-react'
import { Link } from 'react-router-dom'
import * as orderApi from '../../api/orderApi'
import * as paymentApi from '../../api/paymentApi'
import Async from '../../components/common/Async'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import Page from '../../components/common/Page'
import Pagination, { usePaged } from '../../components/common/Pagination'
import StatusBadge from '../../components/common/StatusBadge'
import useAction from '../../hooks/useAction'
import useFetch from '../../hooks/useFetch'
import { formatDateTime, formatPrice } from '../../utils/format'
import { canCancel, newestFirst, paymentFor } from '../../utils/orders'

function OrderList({ orders, payments, onCancel }) {
  const paged = usePaged(newestFirst(orders), 6)
  return (
    <>
      <ul className="space-y-3">
        {paged.items.map((order) => (
          <li key={order.id}>
            <Card className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">Order #{order.id}</h2>
                <div className="flex gap-2"><StatusBadge status={order.status} />{payments && <StatusBadge status={paymentFor(payments, order.id)?.paymentStatus} />}</div>
              </div>
              <p className="text-sm text-coffee">{formatDateTime(order.orderDate)}</p>
              <p className="text-sm">{order.items.map((i) => `${i.quantity} × ${i.productName}`).join(', ')}</p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold">{formatPrice(order.totalAmount)}</span>
                <span className="flex items-center gap-3">
                  {canCancel(order.status) && <Button variant="secondary" onClick={() => onCancel(order.id)}>Cancel</Button>}
                  <Link to={`/orders/${order.id}`} className="font-semibold text-accent-dark underline">View details</Link>
                </span>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <Pagination {...paged} />
    </>
  )
}

export default function OrdersPage() {
  const [target, setTarget] = useState(null)
  const { busy, run } = useAction()
  const state = useFetch(async () => {
    const [orders, payments] = await Promise.all([orderApi.getMyOrders(), paymentApi.getMyPayments().catch(() => null)])
    return { orders, payments }
  }, { interval: 15000 })

  return (
    <Page title="My orders">
      <Async {...state} onRetry={state.reload}>
        {({ orders, payments }) => orders.length === 0
          ? <EmptyState icon={ReceiptText} title="No orders yet" action={<Link to="/menu" className="underline">Browse the menu</Link>} />
          : <OrderList orders={orders} payments={payments} onCancel={setTarget} />}
      </Async>
      <ConfirmDialog open={target !== null} title={`Cancel order #${target}?`} message="This cannot be undone." confirmLabel="Cancel order" loading={busy !== null}
        onCancel={() => setTarget(null)}
        onConfirm={async () => { await run(target, () => orderApi.cancelOrder(target), 'Order cancelled'); setTarget(null); state.reload() }} />
    </Page>
  )
}
