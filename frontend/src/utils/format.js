const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export const formatPrice = (value) => money.format(Number(value ?? 0))

// Backend sends LocalDateTime (no time zone) and some dates can be null.
export const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Not available'
