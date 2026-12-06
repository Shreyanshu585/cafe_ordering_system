import { QrCode } from 'lucide-react'
import { useTableSession } from '../../context/TableSessionContext'

export default function TableBanner() {
  const { session } = useTableSession()
  return (
    <p className={`mb-4 flex items-center gap-2 rounded-xl p-3 text-sm font-medium ${session ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
      <QrCode className="size-5 shrink-0" />
      {session ? `Ordering for table ${session.tableNumber}` : 'Scan the QR code on your table to start ordering.'}
    </p>
  )
}
