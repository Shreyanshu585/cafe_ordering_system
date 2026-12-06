import { Star } from 'lucide-react'

export default function Stars({ value, onChange }) {
  return (
    <div className="flex" role={onChange ? 'group' : 'img'} aria-label={`${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const star = <Star className={`size-6 ${n <= Math.round(value) ? 'fill-accent text-accent' : 'text-latte'}`} />
        return onChange
          ? <button key={n} type="button" onClick={() => onChange(n)} aria-label={`${n} stars`} aria-pressed={n === value} className="p-1">{star}</button>
          : <span key={n}>{star}</span>
      })}
    </div>
  )
}
