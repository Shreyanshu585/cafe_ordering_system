import { useEffect, useState } from 'react'

export default function CountUp({ value, format = (n) => Math.round(n) }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(value); return undefined }
    let frame
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min((now - start) / 900, 1)
      setShown(t === 1 ? value : value * (1 - (1 - t) ** 3))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return format(shown)
}
