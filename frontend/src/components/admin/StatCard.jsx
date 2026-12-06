import CountUp from '../fx/CountUp'
import { tiltHandlers } from '../fx/tilt'

export default function StatCard({ label, value, format, icon: Icon }) {
  return (
    <div {...tiltHandlers} className="tilt flex items-start justify-between gap-2 rounded-2xl border border-beige bg-white p-5 shadow-card">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-coffee">{label}</p>
        <p className="mt-1 truncate font-display text-2xl font-bold">{value == null ? 'Unavailable' : <CountUp value={Number(value)} format={format} />}</p>
      </div>
      {Icon && <span className="hidden size-11 shrink-0 place-items-center rounded-xl bg-beige text-coffee sm:grid"><Icon className="size-5" /></span>}
    </div>
  )
}
