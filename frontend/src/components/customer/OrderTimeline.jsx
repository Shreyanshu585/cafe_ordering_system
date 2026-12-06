import { Check, X } from 'lucide-react'
import { ORDER_STEPS, STEP_LABELS } from '../../utils/orders'

export default function OrderTimeline({ status }) {
  if (status === 'CANCELLED') {
    return <p className="flex items-center gap-2 font-semibold text-red-800"><X className="size-5" /> This order was cancelled or rejected.</p>
  }
  const current = ORDER_STEPS.indexOf(status)
  return (
    <ol className="flex flex-col gap-3 sm:flex-row sm:justify-between">
      {ORDER_STEPS.map((step, i) => (
        <li key={step} aria-current={i === current ? 'step' : undefined} className="flex items-center gap-3 sm:flex-1 sm:flex-col sm:text-center">
          <span className={`grid size-9 shrink-0 place-items-center rounded-full font-semibold ${i <= current ? 'bg-accent text-white' : 'bg-beige text-coffee'} ${i === current && status !== 'COMPLETED' ? 'animate-pulse' : ''}`}>
            {i <= current ? <Check className="size-5" /> : i + 1}
          </span>
          <span className={i === current ? 'font-semibold' : 'text-coffee'}>{STEP_LABELS[step]}</span>
        </li>
      ))}
    </ol>
  )
}
