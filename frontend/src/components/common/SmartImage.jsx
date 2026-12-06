import { useState } from 'react'
import { Coffee } from 'lucide-react'

export default function SmartImage({ src, alt, className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null)
  if (!src || failedSrc === src) {
    return (
      <div role="img" aria-label={alt} className={`grid place-items-center bg-beige text-coffee ${className}`}>
        <Coffee className="size-10" />
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} className={`object-cover ${className}`} />
}
