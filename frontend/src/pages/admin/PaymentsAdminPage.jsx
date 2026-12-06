import { useState } from 'react'
import * as paymentApi from '../../api/paymentApi'
import Async from '../../components/common/Async'
import Button from '../../components/common/Button'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Input from '../../components/common/Input'
import Page from '../../components/common/Page'
import Pagination, { usePaged } from '../../components/common/Pagination'
import Select from '../../components/common/Select'
import StatusBadge from '../../components/common/StatusBadge'
import Table from '../../components/common/Table'
import useAction from '../../hooks/useAction'
import useFetch from '../../hooks/useFetch'
import { formatDateTime, formatPrice } from '../../utils/format'

function PaymentTable({ rows, onConfirm }) {
  const paged = usePaged(rows, 15)
  return <>
    <Table head={['Order', 'Customer', 'Amount', 'Method', 'Status', 'Transaction ID', 'Date', '']} empty={!rows.length && 'No payments match.'}>
      {paged.items.map((p) => (
        <tr key={p.id}>
          <td>#{p.orderId}</td><td>{p.userEmail}</td><td>{formatPrice(p.amount)}</td><td>{p.paymentMethod}</td>
          <td><StatusBadge status={p.paymentStatus} /></td><td className="break-all">{p.transactionId ?? '-'}</td>
          <td>{formatDateTime(p.paymentDate ?? p.createdAt)}</td>
          <td>{p.paymentMethod === 'CASH' && p.paymentStatus === 'PENDING' && <Button onClick={() => onConfirm(p)}>Confirm cash</Button>}</td>
        </tr>
      ))}
    </Table>
    <Pagination {...paged} />
  </>
}

export default function PaymentsAdminPage() {
  const state = useFetch(paymentApi.getAllPayments, { interval: 15000 })
  const [order, setOrder] = useState('')
  const [method, setMethod] = useState('')
  const [status, setStatus] = useState('')
  const [target, setTarget] = useState(null)
  const { busy, run } = useAction()

  return (
    <Page title="Payments">
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Input label="Order ID" inputMode="numeric" value={order} onChange={(e) => setOrder(e.target.value)} />
        <Select label="Method" value={method} onChange={(e) => setMethod(e.target.value)}><option value="">All</option>{['CASH', 'UPI', 'CARD'].map((m) => <option key={m}>{m}</option>)}</Select>
        <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'].map((s) => <option key={s}>{s}</option>)}</Select>
      </div>
      <Async {...state} onRetry={state.reload}>
        {(payments) => <PaymentTable key={`${order}|${method}|${status}`} onConfirm={setTarget}
          rows={payments.filter((p) => (!order.trim() || String(p.orderId) === order.trim()) && (!method || p.paymentMethod === method) && (!status || p.paymentStatus === status))} />}
      </Async>
      <ConfirmDialog open={target !== null} title="Cash received?" message={target ? `Confirm ${formatPrice(target.amount)} for order #${target.orderId}.` : ''} confirmLabel="Confirm" loading={busy !== null}
        onCancel={() => setTarget(null)}
        onConfirm={async () => { await run(target.id, () => paymentApi.confirmCash(target.id), 'Cash confirmed'); setTarget(null); state.reload() }} />
    </Page>
  )
}
