import { useState } from 'react'
import * as orderApi from '../../api/orderApi'
import * as paymentApi from '../../api/paymentApi'
import Async from '../../components/common/Async'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Input from '../../components/common/Input'
import Page from '../../components/common/Page'
import Pagination, { usePaged } from '../../components/common/Pagination'
import Select from '../../components/common/Select'
import StatusBadge from '../../components/common/StatusBadge'
import useAction from '../../hooks/useAction'
import useFetch from '../../hooks/useFetch'
import { formatDateTime, formatPrice } from '../../utils/format'
import { newestFirst, ORDER_STEPS } from '../../utils/orders'

async function load() {
  try {
    return { rows: await orderApi.getAllOrdersWithPayments(), hasPayments: true }
  } catch {
    const orders = await orderApi.getAllOrders() // payment service may be down
    return { rows: orders.map((order) => ({ order, payment: null })), hasPayments: false }
  }
}

function OrderCard({ order, payment, hasPayments, busy, act, onReject }) {
  const [minutes, setMinutes] = useState('10')
  const key = order.id
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">#{order.id} · Table {order.tableNumber ?? 'not recorded'}</h2>
        <div className="flex gap-2">
          <StatusBadge status={order.status} />
          {hasPayments && <StatusBadge status={payment?.paymentStatus} />}
        </div>
      </div>
      <p className="text-sm text-coffee">{order.userEmail} · {formatDateTime(order.orderDate)}</p>
      <details>
        <summary className="cursor-pointer font-medium">{order.items.length} items · {formatPrice(order.totalAmount)}</summary>
        <ul className="mt-2 space-y-1 text-sm">{order.items.map((i) => <li key={i.id}>{i.quantity} × {i.productName} ({formatPrice(i.subtotal)})</li>)}</ul>
        <p className="mt-2 text-sm text-coffee">
          Payment: {payment ? `${payment.paymentMethod}, ${payment.transactionId ?? 'no transaction yet'}` : 'none recorded'}.
          Session #{order.tableSessionId ?? 'unknown'}.
        </p>
      </details>
      <div className="flex flex-wrap items-end gap-2">
        {order.status === 'PENDING' && <>
          <Button loading={busy === key} onClick={() => act(key, () => orderApi.acceptOrder(order.id), 'Order accepted')}>Accept</Button>
          <Button variant="danger" onClick={() => onReject(order.id)}>Reject</Button>
        </>}
        {order.status === 'CONFIRMED' && <>
          <label className="text-sm font-medium">Minutes
            <input type="number" min="1" max="180" value={minutes} onChange={(e) => setMinutes(e.target.value)} className="ml-2 h-11 w-20 rounded-xl border border-latte px-2" />
          </label>
          <Button loading={busy === key} disabled={!(Number.isInteger(Number(minutes)) && Number(minutes) > 0)} onClick={() => act(key, () => orderApi.startPreparing(order.id, Number(minutes)), 'Preparation started')}>Start preparing</Button>
        </>}
        {order.status === 'PREPARING' && <p className="text-sm">Ready by {formatDateTime(order.estimatedReadyAt)} (updates automatically)</p>}
        {order.status === 'READY' && <p className="text-sm font-medium">Waiting for the customer to confirm pickup.</p>}
        {payment?.paymentMethod === 'CASH' && payment.paymentStatus === 'PENDING' && order.status !== 'CANCELLED' &&
          <Button variant="secondary" onClick={() => act(key, () => paymentApi.confirmCash(payment.id), 'Cash confirmed')}>Confirm cash received</Button>}
      </div>
    </Card>
  )
}

function List({ rows, ...props }) {
  const paged = usePaged(rows, 10)
  if (!rows.length) return <p className="py-10 text-center text-coffee">No orders match.</p>
  return <><div className="grid gap-3 xl:grid-cols-2">{paged.items.map(({ order, payment }) => <OrderCard key={order.id} order={order} payment={payment} {...props} />)}</div><Pagination {...paged} /></>
}

export default function OrdersAdminPage() {
  const state = useFetch(load, { interval: 10000 })
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [rejecting, setRejecting] = useState(null)
  const { busy, run } = useAction()
  const act = async (key, call, message) => { await run(key, call, message); await state.reload() }

  return (
    <Page title="Orders">
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <Input label="Search by order ID, email or table" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          {[...ORDER_STEPS, 'CANCELLED'].map((s) => <option key={s}>{s}</option>)}
        </Select>
      </div>
      <Async {...state} onRetry={state.reload}>
        {({ rows, hasPayments }) => {
          const text = query.trim().toLowerCase()
          const byOrder = new Map(rows.map((r) => [r.order.id, r]))
          const filtered = newestFirst(rows.map((r) => r.order))
            .filter((o) => (!status || o.status === status) && (!text || `${o.id} ${o.userEmail} ${o.tableNumber ?? ''}`.toLowerCase().includes(text)))
            .map((o) => byOrder.get(o.id))
          return <>
            {!hasPayments && <p className="mb-3 rounded-xl bg-amber-100 p-3 text-sm">Payment information is unavailable.</p>}
            <List key={`${status}|${text}`} rows={filtered} hasPayments={hasPayments} busy={busy} act={act} onReject={setRejecting} />
          </>
        }}
      </Async>
      <ConfirmDialog open={rejecting !== null} title={`Reject order #${rejecting}?`} message="The order will be cancelled and the customer notified." confirmLabel="Reject" loading={busy !== null}
        onCancel={() => setRejecting(null)}
        onConfirm={async () => { await act(rejecting, () => orderApi.rejectOrder(rejecting), 'Order rejected'); setRejecting(null) }} />
    </Page>
  )
}
