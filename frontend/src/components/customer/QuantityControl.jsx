import { Minus, Plus } from 'lucide-react'

const button = 'grid size-10 place-items-center rounded-full bg-beige transition hover:bg-latte disabled:opacity-50'

export default function QuantityControl({ value, onChange, disabled, label }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" className={button} disabled={disabled} onClick={() => onChange(value - 1)} aria-label="Decrease"><Minus className="size-4" /></button>
      <span className="w-7 text-center font-semibold" aria-live="polite">{value}</span>
      <button type="button" className={button} disabled={disabled} onClick={() => onChange(value + 1)} aria-label="Increase"><Plus className="size-4" /></button>
    </div>
  )
}
