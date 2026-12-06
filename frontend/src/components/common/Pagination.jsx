import { useState } from 'react'
import Button from './Button'

export function usePaged(list, size = 10) {
  const [page, setPage] = useState(1)
  const pages = Math.max(1, Math.ceil(list.length / size))
  const current = Math.min(page, pages)
  return { items: list.slice((current - 1) * size, current * size), page: current, pages, setPage }
}

export default function Pagination({ page, pages, setPage }) {
  if (pages < 2) return null
  return (
    <nav aria-label="Pagination" className="mt-5 flex items-center justify-center gap-3">
      <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
      <span className="text-sm">Page {page} of {pages}</span>
      <Button variant="secondary" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</Button>
    </nav>
  )
}
