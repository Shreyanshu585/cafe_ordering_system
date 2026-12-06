import { CircleCheck, Clock, CreditCard, IndianRupee, ReceiptText, Star, TrendingUp, Users } from 'lucide-react'
import Async from '../../components/common/Async'
import Page from '../../components/common/Page'
import { Donut, methodData, RevenueChart, statusData, TopProducts } from '../../components/admin/Charts'
import StatCard from '../../components/admin/StatCard'
import { formatPrice } from '../../utils/format'
import useAnalytics from './useAnalytics'

export default function DashboardPage() {
  const state = useAnalytics()
  return (
    <Page title="Dashboard">
      <Async {...state} onRetry={state.reload}>
        {({ overview, top, payments, rating, partial }) => {
          return (
            <div className="space-y-4">
              {partial && <p className="rounded-xl bg-amber-100 p-3 text-sm">Some services did not respond, so some figures are missing.</p>}
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatCard label="Total revenue" icon={IndianRupee} value={overview?.revenue.totalRevenue} format={formatPrice} />
                <StatCard label="Today's revenue" icon={TrendingUp} value={overview?.revenue.todayRevenue} format={formatPrice} />
                <StatCard label="Total orders" icon={ReceiptText} value={overview?.orders.totalOrders} />
                <StatCard label="Pending orders" icon={Clock} value={overview?.orders.pendingOrders} />
                <StatCard label="Completed orders" icon={CircleCheck} value={overview?.orders.completedOrders} />
                <StatCard label="Customers who ordered" icon={Users} value={overview?.customers.totalCustomers} />
                <StatCard label="Average rating" icon={Star} value={rating} format={(n) => n.toFixed(1)} />
                <StatCard label="Successful payments" icon={CreditCard} value={overview?.payments.successfulPayments} />
              </div>
              <RevenueChart payments={payments} />
              <div className="grid gap-4 lg:grid-cols-2">
                <Donut title="Order status" data={statusData(overview?.orders)} />
                <Donut title="Collected by method" data={methodData(overview?.payments)} money />
              </div>
              <TopProducts products={top} />
            </div>
          )
        }}
      </Async>
    </Page>
  )
}
