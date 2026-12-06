const COLORS = ['#c68642', '#6f4a30', '#d9bfa6', '#55765b', '#e4572e']

export default function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 60 }, (_, i) => <i key={i} style={{ left: `${(i * 61) % 100}%`, background: COLORS[i % COLORS.length], '--d': `${(i % 12) * 0.09}s` }} />)}
    </div>
  )
}
