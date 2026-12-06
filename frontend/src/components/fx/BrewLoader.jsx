export function BrewCup({ pour = true, steam = false }) {
  return (
    <div className="brew" aria-hidden="true">
      {pour && <span className="brew-pour" />}
      {steam && <svg className="brew-steam" viewBox="0 0 50 36"><path d="M12 34C4 24 22 18 12 4" /><path d="M32 34C24 22 42 16 32 2" /></svg>}
      <span className="brew-handle" />
      <span className="brew-cup"><span className="brew-liquid" /></span>
      <span className="brew-plate" />
    </div>
  )
}

export default function BrewLoader({ label = 'Brewing…' }) {
  return (
    <div role="status" className="flex flex-col items-center gap-2 py-16 text-coffee">
      <BrewCup />
      <span className="font-display">{label}</span>
    </div>
  )
}
