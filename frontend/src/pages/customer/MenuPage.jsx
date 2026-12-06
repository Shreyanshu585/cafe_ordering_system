import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import * as categoryApi from '../../api/categoryApi'
import * as productApi from '../../api/productApi'
import Async from '../../components/common/Async'
import EmptyState from '../../components/common/EmptyState'
import ErrorState from '../../components/common/ErrorState'
import Page from '../../components/common/Page'
import Select from '../../components/common/Select'
import BrewLoader from '../../components/fx/BrewLoader'
import Reveal from '../../components/fx/Reveal'
import ProductCard from '../../components/customer/ProductCard'
import TableBanner from '../../components/customer/TableBanner'
import { useTableSession } from '../../context/TableSessionContext'
import useFetch from '../../hooks/useFetch'
import { readTableId } from '../../utils/redirect'

const loadMenu = () => Promise.all([categoryApi.getActiveCategories(), productApi.getAvailableProducts()])
  .then(([categories, products]) => ({ categories, products }))

export default function MenuPage() {
  const [params, setParams] = useSearchParams()
  const tableId = readTableId(params.toString())
  const { session, status, message, scan } = useTableSession()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('')
  const menu = useFetch(loadMenu)
  const selected = Number(params.get('category')) || null

  // QR link: open the table session once per table id.
  useEffect(() => { if (tableId) scan(tableId) }, [tableId]) // eslint-disable-line react-hooks/exhaustive-deps

  const matches = !tableId || String(session?.tableId) === tableId

  // Drop ?table once the session is open, so a refresh recovers it and never starts a new one.
  useEffect(() => {
    if (tableId && status === 'ready' && matches) {
      setParams((p) => { const next = new URLSearchParams(p); next.delete('table'); return next }, { replace: true })
    }
  }, [tableId, status, matches, setParams])
  if (tableId && status === 'error') {
    return <ErrorState message={message} onRetry={() => scan(tableId)} />
  }
  if (tableId && (status !== 'ready' || !matches)) {
    return <BrewLoader label="Opening your table…" />
  }

  const choose = (id) => setParams((p) => {
    const next = new URLSearchParams(p)
    if (id) next.set('category', id); else next.delete('category')
    return next
  }, { replace: true })
  const chip = (active) => `shrink-0 rounded-full px-5 py-2 font-medium transition ${active ? 'bg-chocolate text-cream' : 'bg-beige hover:bg-latte'}`

  return (
    <Page title="Menu">
      <TableBanner />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
      <label className="relative block flex-1">
        <span className="sr-only">Search the menu</span>
        <Search className="absolute left-4 top-3 size-5 text-coffee" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search dishes and drinks" className="min-h-11 w-full rounded-full border border-latte bg-white pl-12 pr-4" />
      </label>
      <Select label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} className="sm:w-52">
        <option value="">Recommended</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name A to Z</option>
      </Select>
      </div>
      <Async {...menu} onRetry={menu.reload}>
        {({ categories, products }) => {
          const activeIds = new Set(categories.map((c) => c.id))
          const text = query.trim().toLowerCase()
          const shown = products.filter((p) => activeIds.has(p.categoryId)
            && (!selected || p.categoryId === selected)
            && (!text || `${p.name} ${p.description ?? ''}`.toLowerCase().includes(text)))
          if (sort === 'low') shown.sort((a, b) => a.price - b.price)
          else if (sort === 'high') shown.sort((a, b) => b.price - a.price)
          else if (sort === 'name') shown.sort((a, b) => a.name.localeCompare(b.name))
          const names = new Map(categories.map((c) => [c.id, c.name]))
          return (
            <>
              <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
                <button type="button" className={chip(!selected)} onClick={() => choose(null)}>All</button>
                {categories.map((c) => <button key={c.id} type="button" className={chip(selected === c.id)} onClick={() => choose(c.id)}>{c.name}</button>)}
              </div>
              {shown.length === 0
                ? <EmptyState title="Nothing here yet" message="Try another category or search." />
                : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 0.08}><ProductCard product={p} categoryName={names.get(p.categoryId)} canOrder={Boolean(session)} /></Reveal>)}</div>}
            </>
          )
        }}
      </Async>
    </Page>
  )
}
