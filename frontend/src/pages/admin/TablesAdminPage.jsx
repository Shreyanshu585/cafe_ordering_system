import { useState } from 'react'
import * as tableApi from '../../api/tableApi'
import QrPoster from '../../components/admin/QrPoster'
import Async from '../../components/common/Async'
import Button from '../../components/common/Button'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import Input from '../../components/common/Input'
import Modal from '../../components/common/Modal'
import Page from '../../components/common/Page'
import StatusBadge from '../../components/common/StatusBadge'
import Table from '../../components/common/Table'
import useAction from '../../hooks/useAction'
import useFetch from '../../hooks/useFetch'
import { formatDateTime } from '../../utils/format'

function TableForm({ table, existing, busy, onSave }) {
  const [number, setNumber] = useState(table.tableNumber ?? '')
  const [error, setError] = useState('')
  return (
    <form noValidate className="space-y-3" onSubmit={(e) => {
      e.preventDefault()
      const value = number.trim()
      if (!value) return setError('Enter a table number.')
      // The backend does not check duplicates on create.
      if (existing.some((t) => t.id !== table.id && t.tableNumber === value)) return setError('That table number already exists.')
      onSave(value)
    }}>
      <Input label="Table number" value={number} error={error} onChange={(e) => setNumber(e.target.value)} />
      <Button type="submit" loading={busy}>Save</Button>
    </form>
  )
}

export default function TablesAdminPage() {
  const tables = useFetch(tableApi.getTables, { interval: 15000 })
  const sessions = useFetch(tableApi.getActiveSessions, { interval: 15000 })
  const [editing, setEditing] = useState(null)
  const [qr, setQr] = useState(null)
  const [confirm, setConfirm] = useState(null) // {title, message, run}
  const { busy, run } = useAction()
  const act = async (key, call, message) => {
    const ok = await run(key, call, message)
    if (ok) await Promise.all([tables.reload(), sessions.reload()])
    return ok
  }

  return (
    <Page title="Tables & QR Codes" actions={<Button onClick={() => setEditing({})}>Add table</Button>}>
      <Async {...tables} onRetry={tables.reload}>
        {(list) => (
          <Table head={['Table', 'Status', 'Actions']} empty={!list.length && 'No tables yet.'}>
            {list.map((t) => (
              <tr key={t.id}>
                <td className="font-semibold">{t.tableNumber}</td>
                <td><StatusBadge status={t.status} /></td>
                <td><div className="flex flex-wrap gap-2">
                  <Button onClick={() => setQr(t)}>QR code</Button>
                  <Button variant="secondary" onClick={() => setEditing(t)}>Edit</Button>
                  <Button variant="danger" disabled={t.status === 'OCCUPIED'} onClick={() => setConfirm({ title: `Delete table ${t.tableNumber}?`, message: 'Tables with past sessions may be refused by the database.', run: () => act(t.id, () => tableApi.deleteTable(t.id), 'Table deleted') })}>Delete</Button>
                </div></td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
      <h2 className="mb-3 mt-8 text-2xl font-bold">Active sessions</h2>
      <Async {...sessions} onRetry={sessions.reload} rows={1}>
        {(list) => (
          <Table head={['Table', 'Customer', 'Started', 'Action']} empty={!list.length && 'No active sessions.'}>
            {list.map((s) => (
              <tr key={s.sessionId}>
                <td>{s.tableNumber}</td><td>{s.customerEmail}</td><td>{formatDateTime(s.createdAt)}</td>
                <td><Button variant="secondary" onClick={() => setConfirm({ title: `Close table ${s.tableNumber}?`, message: 'Check that the customer has finished and paid.', run: () => act(s.sessionId, () => tableApi.closeSession(s.sessionId), 'Session closed') })}>Close session</Button></td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
      <Modal open={editing !== null} title={editing?.id ? 'Edit table' : 'Add table'} onClose={() => setEditing(null)}>
        {editing && <TableForm table={editing} existing={tables.data ?? []} busy={busy !== null}
          onSave={async (n) => { if (await act('save', () => (editing.id ? tableApi.updateTable(editing.id, n) : tableApi.createTable(n)), 'Table saved')) setEditing(null) }} />}
      </Modal>
      <Modal open={qr !== null} title={`Table ${qr?.tableNumber}`} onClose={() => setQr(null)}>{qr && <QrPoster table={qr} />}</Modal>
      <ConfirmDialog open={confirm !== null} title={confirm?.title} message={confirm?.message} loading={busy !== null}
        onCancel={() => setConfirm(null)} onConfirm={async () => { await confirm.run(); setConfirm(null) }} />
    </Page>
  )
}
