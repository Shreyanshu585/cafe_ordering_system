import { TriangleAlert } from 'lucide-react'
import Button from './Button'
import EmptyState from './EmptyState'

export default function ErrorState({ message, onRetry }) {
  return (
    <EmptyState
      icon={TriangleAlert}
      title="That did not work"
      message={message}
      action={onRetry && <Button onClick={onRetry}>Try again</Button>}
    />
  )
}
