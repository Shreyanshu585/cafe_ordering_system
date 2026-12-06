import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'

export default function NotFoundPage() {
  return <EmptyState title="Page not found" action={<Link to="/" className="font-semibold text-accent-dark underline">Back to home</Link>} />
}
