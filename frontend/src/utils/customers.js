export function summariseCustomers(orders, payments) {
  const customers = new Map()
  const entry = (email) => {
    if (!customers.has(email)) customers.set(email, { email, orders: 0, paid: 0, lastOrder: null })
    return customers.get(email)
  }
  for (const order of orders) {
    if (!order.userEmail) continue
    const c = entry(order.userEmail)
    c.orders += 1
    if (order.orderDate && (!c.lastOrder || order.orderDate > c.lastOrder)) c.lastOrder = order.orderDate
  }
  for (const payment of payments) {
    if (payment.paymentStatus === 'SUCCESS' && customers.has(payment.userEmail)) {
      entry(payment.userEmail).paid += Number(payment.amount ?? 0)
    }
  }
  return [...customers.values()].sort((a, b) => b.orders - a.orders)
}
