import { useState } from 'react'
import * as orderApi from '../../api/orderApi'
import * as paymentApi from '../../api/paymentApi'
import Async from '../../components/common/Async'
import Input from '../../components/common/Input'
import Page from '../../components/common/Page'
import Table from '../../components/common/Table'
import useFetch from '../../hooks/useFetch'
import { summariseCustomers } from '../../utils/customers'
import { formatDateTime, formatPrice } from '../../utils/format'

export default function CustomersAdminPage() {
  const [query, setQuery] = useState('')
  const state = useFetch(async () => {
    const [orders, payments] = await Promise.all([orderApi.getAllOrders(), paymentApi.getAllPayments().catch(() => null)])
    return { rows: summariseCustomers(orders, payments ?? []), hasPayments: payments !== null }
  })
  return (
    <Page title="Customers">
      <p className="mb-4 rounded-xl bg-amber-100 p-3 text-sm">The backend has no customer list. This is built from orders, so names and customers who never ordered are not shown.</p>
      <div className="mb-4"><Input label="Search email" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
      <Async {...state} onRetry={state.reload}>
        {({ rows, hasPayments }) => {
          const shown = rows.filter((r) => r.email.toLowerCase().includes(query.trim().toLowerCase()))
          return (
            <Table head={['Email', 'Orders', 'Total paid', 'Last order']} empty={!shown.length && 'No customers found.'}>
              {shown.map((c) => <tr key={c.email}><td>{c.email}</td><td>{c.orders}</td><td>{hasPayments ? formatPrice(c.paid) : 'Unavailable'}</td><td>{formatDateTime(c.lastOrder)}</td></tr>)}
            </Table>
          )
        }}
      </Async>
    </Page>
  )
}
