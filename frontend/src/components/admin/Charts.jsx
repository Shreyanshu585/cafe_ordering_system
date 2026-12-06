import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { revenueSeries } from '../../utils/charts'
import { formatPrice } from '../../utils/format'
import Card from '../common/Card'

const COLORS = ['#c68642', '#6f4a30', '#d9bfa6', '#26180f', '#55765b', '#b3403a']

function Panel({ title, empty, children, actions }) {
  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">{title}</h2>{actions}</div>
      {empty ? <p className="grid h-60 place-items-center text-coffee">No data yet</p> : <div className="h-60"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>}
    </Card>
  )
}

export function RevenueChart({ payments }) {
  const [period, setPeriod] = useState('daily')
  const series = payments ? revenueSeries(payments, period) : []
  return (
    <Panel title="Revenue" empty={!series.some((s) => s.revenue)} actions={
      <div className="flex gap-1">{['daily', 'weekly', 'monthly'].map((p) => (
        <button key={p} type="button" onClick={() => setPeriod(p)} aria-pressed={p === period} className={`rounded-full px-3 py-1 text-sm capitalize ${p === period ? 'bg-chocolate text-cream' : 'bg-beige'}`}>{p}</button>
      ))}</div>
    }>
      <BarChart data={series}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" fontSize={12} /><YAxis fontSize={12} /><Tooltip formatter={(v) => formatPrice(v)} /><Bar dataKey="revenue" fill="#c68642" radius={[6, 6, 0, 0]} /></BarChart>
    </Panel>
  )
}

export function Donut({ title, data, money }) {
  const shown = data.filter((d) => d.value > 0)
  return (
    <Panel title={title} empty={shown.length === 0}>
      <PieChart>
        <Pie data={shown} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>{shown.map((d, i) => <Cell key={d.name} fill={COLORS[i % COLORS.length]} />)}</Pie>
        <Tooltip formatter={(v) => (money ? formatPrice(v) : v)} /><Legend />
      </PieChart>
    </Panel>
  )
}

export function TopProducts({ products }) {
  return (
    <Panel title="Top-selling products" empty={!products?.length}>
      <BarChart data={products} layout="vertical" margin={{ left: 20 }}><XAxis type="number" allowDecimals={false} fontSize={12} /><YAxis type="category" dataKey="productName" width={110} fontSize={12} /><Tooltip /><Bar dataKey="totalQuantitySold" name="Sold" fill="#6f4a30" radius={[0, 6, 6, 0]} /></BarChart>
    </Panel>
  )
}

export const statusData = (o) => o ? [
  { name: 'Pending', value: o.pendingOrders }, { name: 'Confirmed', value: o.confirmedOrders }, { name: 'Preparing', value: o.preparingOrders },
  { name: 'Ready', value: o.readyOrders }, { name: 'Completed', value: o.completedOrders }, { name: 'Cancelled', value: o.cancelledOrders },
] : []

export const methodData = (p) => p ? [
  { name: 'Cash', value: Number(p.cashPayments) }, { name: 'UPI', value: Number(p.upiPayments) }, { name: 'Card', value: Number(p.cardPayments) },
] : []
