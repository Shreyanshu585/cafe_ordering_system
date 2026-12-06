const FACES = 36
const RADIUS = 78
const WIDTH = 2 * RADIUS * Math.tan(Math.PI / FACES) + 1
const BEANS = [[0, -40], [72, 30], [144, -10], [216, 55], [288, -60]]

// A mug built from CSS 3D faces. It spins by itself and leans toward the pointer.
export default function Cup3D({ className = '' }) {
  function lean(event) {
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--tx', `${((event.clientX - box.left) / box.width - 0.5) * 30}deg`)
    event.currentTarget.style.setProperty('--ty', `${((event.clientY - box.top) / box.height - 0.5) * -18}deg`)
  }
  const rest = (event) => { event.currentTarget.style.removeProperty('--tx'); event.currentTarget.style.removeProperty('--ty') }

  return (
    <div className={`cup-stage ${className}`} onPointerMove={lean} onPointerLeave={rest} aria-hidden="true">
      <svg className="steam" viewBox="0 0 140 120">
        <path d="M40 110C20 85 62 70 44 44S52 18 46 8" />
        <path d="M72 108C52 82 94 66 74 42S86 16 76 4" />
        <path d="M104 110C86 88 122 72 106 50S112 24 108 14" />
      </svg>
      <div className="cup-tilt">
        <div className="cup-disc cup-saucer" />
        <div className="cup-spin">
          <div className="cup-disc cup-bottom" />
          {Array.from({ length: FACES }, (_, i) => (
            <div key={i} className="cup-face" style={{ '--w': `${WIDTH}px`, transform: `rotateY(${(i * 360) / FACES}deg) translateZ(${RADIUS}px)`, animationDelay: `calc(var(--spin) * ${-i / FACES})` }} />
          ))}
          <svg className="cup-emblem" viewBox="0 0 34 34">
            <circle cx="17" cy="17" r="16" fill="#faf5ee" />
            <ellipse cx="17" cy="17" rx="7" ry="10" fill="#6f4a30" transform="rotate(35 17 17)" />
            <path d="M22 10C14 14 20 20 12 24" stroke="#faf5ee" strokeWidth="1.8" fill="none" />
          </svg>
          <div className="cup-handle" />
          <div className="cup-disc cup-top" />
        </div>
        <div className="cup-orbit">
          {BEANS.map(([angle, y]) => <span key={angle} style={{ '--a': `${angle}deg`, '--y': `${y}px` }}><i className="bean" /></span>)}
        </div>
      </div>
    </div>
  )
}
