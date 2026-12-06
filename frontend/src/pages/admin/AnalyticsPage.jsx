import Async from '../../components/common/Async'
import Page from '../../components/common/Page'
import { Donut, methodData, RevenueChart, statusData, TopProducts } from '../../components/admin/Charts'
import StatCard from '../../components/admin/StatCard'
import Table from '../../components/common/Table'
import { formatPrice } from '../../utils/format'
import useAnalytics from './useAnalytics'

export default function AnalyticsPage() {
  const state = useAnalytics()
  return (
    <Page title="Analytics">
      <Async {...state} onRetry={state.reload}>
        {({ overview, top, payments }) => !overview ? <p>The analytics service did not respond.</p> : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <StatCard label="This week" value={overview.revenue.weeklyRevenue} format={formatPrice} />
              <StatCard label="This month" value={overview.revenue.monthlyRevenue} format={formatPrice} />
              <StatCard label="Cash revenue" value={overview.revenue.cashRevenue} format={formatPrice} />
              <StatCard label="Online revenue" value={overview.revenue.onlineRevenue} format={formatPrice} />
              <StatCard label="Refunded" value={overview.revenue.refundedAmount} format={formatPrice} />
              <StatCard label="Customers ordering today" value={overview.customers.activeCustomers} />
              <StatCard label="Repeat customers" value={overview.customers.repeatCustomers} />
              <StatCard label="Total payments" value={overview.payments.totalPayments} />
            </div>
            <RevenueChart payments={payments} />
            <div className="grid gap-4 lg:grid-cols-3">
              <Donut title="Order status" data={statusData(overview.orders)} />
              <Donut title="Collected by method" data={methodData(overview.payments)} money />
              <Donut title="Payment status" data={[
                { name: 'Success', value: overview.payments.successfulPayments }, { name: 'Pending', value: overview.payments.pendingPayments },
                { name: 'Failed', value: overview.payments.failedPayments }, { name: 'Refunded', value: overview.payments.refundedPayments },
              ]} />
            </div>
            <TopProducts products={top} />
            <Table head={['Product', 'Sold', 'Revenue']} empty={!top?.length && 'No completed, paid orders yet.'}>
              {top?.map((p) => <tr key={p.productId}><td>{p.productName}</td><td>{p.totalQuantitySold}</td><td>{formatPrice(p.totalRevenue)}</td></tr>)}
            </Table>
          </div>
        )}
      </Async>
    </Page>
  )
}
