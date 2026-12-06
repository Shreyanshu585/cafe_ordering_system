import { useEffect, useRef } from 'react'

// Fades and lifts content in when it scrolls into view.
export default function Reveal({ delay = 0, className = '', children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!window.IntersectionObserver) { el.classList.add('in'); return undefined }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { el.classList.add('in'); observer.disconnect() }
    }, { threshold: 0.12 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${className}`} style={{ '--d': `${delay}s` }}>{children}</div>
}
