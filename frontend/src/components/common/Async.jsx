import { friendlyError } from '../../utils/errors'
import ErrorState from './ErrorState'
import Skeleton from './Skeleton'

// Shows skeletons, then an error with retry, then the content.
export default function Async({ loading, error, data, onRetry, rows = 3, children }) {
  if (loading) {
    return <div className="space-y-3">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
  }
  if (data === undefined) return <ErrorState message={error ? friendlyError(error) : undefined} onRetry={onRetry} />
  return children(data)
}
