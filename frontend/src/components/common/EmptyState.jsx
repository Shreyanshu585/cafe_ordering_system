import { Coffee } from 'lucide-react'

export default function EmptyState({ icon: Icon = Coffee, title, message, action }) {
  return (
    <div className="page-enter mx-auto max-w-md px-4 py-16 text-center">
      <span className="mx-auto mb-4 grid size-20 animate-bounce place-items-center rounded-full bg-beige text-coffee [animation-duration:2.4s]">
        <Icon aria-hidden="true" className="size-9" />
      </span>
      <h2 className="text-2xl font-bold">{title}</h2>
      {message && <p className="mt-2 text-coffee">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
