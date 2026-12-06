import { LoaderCircle } from 'lucide-react'

export default function Spinner({ label = 'Loading' }) {
  return <LoaderCircle role="status" aria-label={label} className="size-5 animate-spin" />
}
