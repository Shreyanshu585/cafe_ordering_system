import { useState } from 'react'
import * as categoryApi from '../../api/categoryApi'
import * as menuApi from '../../api/menuApi'
import * as productApi from '../../api/productApi'
import Async from '../../components/common/Async'
import Button from '../../components/common/Button'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Input from '../../components/common/Input'
import Modal from '../../components/common/Modal'
import Page from '../../components/common/Page'
import Select from '../../components/common/Select'
import SmartImage from '../../components/common/SmartImage'
import Table from '../../components/common/Table'
import useAction from '../../hooks/useAction'
import useFetch from '../../hooks/useFetch'
import { formatPrice } from '../../utils/format'

async function load() {
  const [products, categories, menu] = await Promise.all([
    productApi.getAllProducts(), categoryApi.getAllCategories(), menuApi.getAdminMenu().catch(() => null),
  ])
  return { products, categories, menu: menu?.allMenuItems ?? null }
}

function ProductForm({ product, categories, busy, onSave }) {
  const [form, setForm] = useState({ name: '', description: '', price: '', imageURL: '', categoryId: '', ...product })
  const [errors, setErrors] = useState({})
  const field = (name) => ({ value: form[name] ?? '', error: errors[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) })

  function submit(e) {
    e.preventDefault()
    const found = {}
    if (!form.name.trim()) found.name = 'Enter a name.'
    if (!(Number(form.price) > 0)) found.price = 'Enter a price above zero.'
    if (!form.categoryId) found.categoryId = 'Choose a category.'
    setErrors(found)
    if (Object.keys(found).length) return
    onSave({ name: form.name.trim(), description: form.description, price: Number(form.price), imageURL: form.imageURL, categoryId: Number(form.categoryId) })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <Input label="Name" {...field('name')} />
      <Input label="Description" maxLength={1000} {...field('description')} />
      <Input label="Price" type="number" step="0.01" min="0" {...field('price')} />
      <Input label="Image URL (the backend has no upload)" {...field('imageURL')} />
      <Select label="Category" {...field('categoryId')}>
        <option value="">Choose</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Select>
      {errors.categoryId && <p className="text-sm text-red-700">{errors.categoryId}</p>}
      <Button type="submit" loading={busy}>Save</Button>
    </form>
  )
}

export default function ProductsAdminPage() {
  const state = useFetch(load)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [editing, setEditing] = useState(null) // {} for a new product
  const [removing, setRemoving] = useState(null)
  const { busy, run } = useAction()
  const act = async (key, call, message) => {
    const ok = await run(key, call, message)
    if (ok) await state.reload()
    return ok
  }

  return (
    <Page title="Products" actions={<Button disabled={!state.data} onClick={() => setEditing({})}>Add product</Button>}>
      <Async {...state} onRetry={state.reload}>
        {({ products, categories, menu }) => {
          const names = new Map(categories.map((c) => [c.id, c.name]))
          const shown = products.filter((p) => (!category || p.categoryId === Number(category)) && p.name.toLowerCase().includes(query.trim().toLowerCase()))
          return <>
            <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_14rem]">
              <Input label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
              <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <Table head={['Image', 'Product', 'Category', 'Price', 'Available', 'Home page', 'Actions']} empty={!shown.length && 'No products found.'}>
              {shown.map((p) => {
                const listed = menu?.find((m) => m.productId === p.id)
                return (
                  <tr key={p.id} className={p.active ? '' : 'opacity-50'}>
                    <td><SmartImage src={p.imageURL} alt={p.name} className="size-14 rounded-xl" /></td>
                    <td><p className="font-semibold">{p.name}{!p.active && ' (deleted)'}</p><p className="max-w-xs text-coffee">{p.description}</p></td>
                    <td>{names.get(p.categoryId) ?? p.categoryId}</td>
                    <td>{formatPrice(p.price)}</td>
                    <td><input type="checkbox" aria-label={`${p.name} available`} checked={Boolean(p.available)} disabled={!p.active || busy !== null} onChange={() => act(p.id, () => productApi.setAvailability(p.id, !p.available), 'Availability updated')} className="size-5 accent-accent" /></td>
                    <td>{menu === null ? 'Unavailable' : <input type="checkbox" aria-label={`Show ${p.name} on home page`} checked={Boolean(listed)} disabled={busy !== null || (!listed && (!p.active || !p.available))}
                      onChange={() => act(p.id, () => (listed ? menuApi.removeMenuItem(listed.menuItemId) : menuApi.addMenuItem(p.id)), 'Home page updated')} className="size-5 accent-accent" />}</td>
                    <td>{p.active && <div className="flex gap-2"><Button variant="secondary" onClick={() => setEditing(p)}>Edit</Button><Button variant="danger" onClick={() => setRemoving(p)}>Delete</Button></div>}</td>
                  </tr>
                )
              })}
            </Table>
          </>
        }}
      </Async>
      <Modal open={editing !== null} title={editing?.id ? 'Edit product' : 'Add product'} onClose={() => setEditing(null)}>
        {editing && <ProductForm product={editing} categories={state.data?.categories ?? []} busy={busy !== null}
          onSave={async (body) => { if (await act('save', () => (editing.id ? productApi.updateProduct(editing.id, body) : productApi.createProduct(body)), 'Product saved')) setEditing(null) }} />}
      </Modal>
      <ConfirmDialog open={removing !== null} title={`Delete ${removing?.name}?`} message="The product is marked deleted. The backend has no way to restore it." confirmLabel="Delete" loading={busy !== null}
        onCancel={() => setRemoving(null)}
        onConfirm={async () => { await act('del', () => productApi.deleteProduct(removing.id), 'Product deleted'); setRemoving(null) }} />
    </Page>
  )
}
