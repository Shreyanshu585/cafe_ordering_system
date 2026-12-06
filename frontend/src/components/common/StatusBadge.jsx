const colors = {
  PENDING: 'bg-amber-100 text-amber-900',
  CONFIRMED: 'bg-sky-100 text-sky-900',
  PREPARING: 'bg-orange-100 text-orange-900',
  READY: 'bg-emerald-100 text-emerald-900',
  COMPLETED: 'bg-green-200 text-green-900',
  SUCCESS: 'bg-green-200 text-green-900',
  AVAILABLE: 'bg-emerald-100 text-emerald-900',
  OCCUPIED: 'bg-orange-100 text-orange-900',
  CANCELLED: 'bg-red-100 text-red-900',
  FAILED: 'bg-red-100 text-red-900',
}

export default function StatusBadge({ status, fallback = 'NOT PAID' }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${colors[status] ?? 'bg-beige'}`}>
      {status ?? fallback}
    </span>
  )
}
