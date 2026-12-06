// The backend has no time series, so these are built from the payment list,
// using the same rule as analytics-service: SUCCESS only, paymentDate else createdAt.
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

function weekStart(d) {
  const day = startOfDay(d)
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7)) // Monday
  return day
}

const PERIODS = {
  daily: { count: 7, start: startOfDay, back: (d, i) => d.setDate(d.getDate() - i), format: { day: 'numeric', month: 'short' } },
  weekly: { count: 8, start: weekStart, back: (d, i) => d.setDate(d.getDate() - 7 * i), format: { day: 'numeric', month: 'short' } },
  monthly: { count: 6, start: (d) => new Date(d.getFullYear(), d.getMonth(), 1), back: (d, i) => d.setMonth(d.getMonth() - i), format: { month: 'short', year: '2-digit' } },
}

export function revenueSeries(payments, period, now = new Date()) {
  const { count, start, back, format } = PERIODS[period]
  const buckets = Array.from({ length: count }, (_, index) => {
    const date = start(now)
    back(date, count - 1 - index)
    return { key: date.getTime(), label: date.toLocaleDateString('en-IN', format), revenue: 0 }
  })
  for (const payment of payments) {
    if (payment.paymentStatus !== 'SUCCESS') continue
    const when = payment.paymentDate ?? payment.createdAt
    if (!when) continue
    const key = start(new Date(when)).getTime()
    const bucket = buckets.find((b) => b.key === key)
    if (bucket) bucket.revenue += Number(payment.amount ?? 0)
  }
  return buckets
}
