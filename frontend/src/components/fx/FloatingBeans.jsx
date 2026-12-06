export default function FloatingBeans({ count = 12 }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="float-bean" style={{ left: `${(i * 37 + 5) % 96}%`, top: `${(i * 53 + 9) % 88}%`, '--rot': `${(i * 47) % 180}deg`, animationDelay: `${-i * 0.8}s`, animationDuration: `${6 + (i % 4)}s` }}>
          <i className="bean" />
        </span>
      ))}
    </div>
  )
}
