import { useState } from 'react'
import * as categoryApi from '../../api/categoryApi'
import * as productApi from '../../api/productApi'
import Async from '../../components/common/Async'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Modal from '../../components/common/Modal'
import Page from '../../components/common/Page'
import Table from '../../components/common/Table'
import useAction from '../../hooks/useAction'
import useFetch from '../../hooks/useFetch'

function CategoryForm({ category, busy, onSave }) {
  const [form, setForm] = useState({ name: '', description: '', imageURL: '', active: true, ...category })
  const [error, setError] = useState('')
  const field = (name) => ({ value: form[name] ?? '', onChange: (e) => setForm({ ...form, [name]: e.target.value }) })
  return (
    <form noValidate className="space-y-3" onSubmit={(e) => {
      e.preventDefault()
      if (!form.name.trim()) return setError('Enter a name.')
      onSave({ name: form.name.trim(), description: form.description, imageURL: form.imageURL, active: form.active })
    }}>
      <Input label="Name" error={error} {...field('name')} />
      <Input label="Description" {...field('description')} />
      <Input label="Image URL" {...field('imageURL')} />
      <Button type="submit" loading={busy}>Save</Button>
    </form>
  )
}

export default function CategoriesAdminPage() {
  const state = useFetch(async () => {
    const [categories, products] = await Promise.all([categoryApi.getAllCategories(), productApi.getAllProducts()])
    return { categories, products }
  })
  const [editing, setEditing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const { busy, run } = useAction()
  const act = async (key, call, message) => {
    const ok = await run(key, call, message)
    if (ok) await state.reload()
    return ok
  }
  const inView = state.data?.products.filter((p) => p.categoryId === viewing?.id && p.active) ?? []

  return (
    <Page title="Categories" actions={<Button onClick={() => setEditing({})}>Add category</Button>}>
      <Async {...state} onRetry={state.reload}>
        {({ categories, products }) => (
          <Table head={['Name', 'Description', 'Products', 'Status', 'Actions']} empty={!categories.length && 'No categories yet.'}>
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="font-semibold">{c.name}</td>
                <td>{c.description}</td>
                <td><button type="button" className="underline" onClick={() => setViewing(c)}>{products.filter((p) => p.categoryId === c.id && p.active).length} products</button></td>
                <td>{c.active ? 'Active' : 'Inactive'}</td>
                <td><div className="flex gap-2">
                  <Button variant="secondary" onClick={() => setEditing(c)}>Edit</Button>
                  <Button variant={c.active ? 'danger' : 'primary'} loading={busy === c.id} onClick={() => act(c.id, () => categoryApi.setCategoryActive(c.id, !c.active), 'Category updated')}>{c.active ? 'Deactivate' : 'Activate'}</Button>
                </div></td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
      <p className="mt-3 text-sm text-coffee">Categories cannot be deleted in this backend; deactivate them instead.</p>
      <Modal open={editing !== null} title={editing?.id ? 'Edit category' : 'Add category'} onClose={() => setEditing(null)}>
        {editing && <CategoryForm category={editing} busy={busy !== null}
          onSave={async (body) => { if (await act('save', () => (editing.id ? categoryApi.updateCategory(editing.id, body) : categoryApi.createCategory(body)), 'Category saved')) setEditing(null) }} />}
      </Modal>
      <Modal open={viewing !== null} title={`${viewing?.name} products`} onClose={() => setViewing(null)}>
        {inView.length ? <ul className="list-disc pl-5">{inView.map((p) => <li key={p.id}>{p.name}</li>)}</ul> : <p>No products in this category.</p>}
      </Modal>
    </Page>
  )
}
