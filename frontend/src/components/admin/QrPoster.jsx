import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import * as tableApi from '../../api/tableApi'
import useFetch from '../../hooks/useFetch'
import { CAFE } from '../../utils/cafe'
import Async from '../common/Async'
import Button from '../common/Button'

// Draws cafe name, QR code, table number and label into one printable PNG.
async function drawPoster(blob, tableNumber) {
  const image = await createImageBitmap(blob)
  const canvas = Object.assign(document.createElement('canvas'), { width: 900, height: 1200 })
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#faf5ee'
  ctx.fillRect(0, 0, 900, 1200)
  ctx.fillStyle = '#26180f'
  ctx.textAlign = 'center'
  ctx.font = 'bold 72px Georgia, serif'
  ctx.fillText(CAFE.name, 450, 130)
  ctx.imageSmoothingEnabled = false // keep QR edges sharp
  ctx.drawImage(image, 75, 190, 750, 750)
  ctx.font = 'bold 60px sans-serif'
  ctx.fillText(`Table ${tableNumber}`, 450, 1035)
  ctx.fillStyle = '#9a5f25'
  ctx.font = 'bold 52px sans-serif'
  ctx.fillText('Scan to Order', 450, 1120)
  return canvas.toDataURL('image/png')
}

export default function QrPoster({ table }) {
  const state = useFetch(async () => drawPoster(await tableApi.getQrImage(table.id), table.tableNumber), { key: table.id })
  const [copied, setCopied] = useState(false)
  useEffect(() => setCopied(false), [table.id])
  const local = /\/\/(localhost|127\.0\.0\.1)/.test(table.qrCode ?? '')

  async function copy() {
    try { await navigator.clipboard.writeText(table.qrCode); setCopied(true) } catch { toast.error('Select the address and copy it.') }
  }

  return (
    <div className="space-y-3">
      {local && <p className="no-print rounded-xl bg-red-100 p-3 text-sm text-red-900">This code points to localhost and will not work on customers' phones. Change app.frontend.base-url in table-service, then create the table again.</p>}
      <Async {...state} onRetry={state.reload} rows={1}>
        {(url) => <>
          <img src={url} alt={`QR code for table ${table.tableNumber}`} className="print-area mx-auto w-full max-w-xs" />
          <div className="no-print flex flex-wrap justify-center gap-2">
            <a href={url} download={`table-${table.tableNumber}-qr.png`} className="inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-semibold text-white">Download PNG</a>
            <Button variant="secondary" onClick={() => window.print()}>Print</Button>
            <Button variant="secondary" onClick={copy}>{copied ? 'Copied' : 'Copy link'}</Button>
          </div>
        </>}
      </Async>
      <p className="no-print break-all text-center text-sm text-coffee">{table.qrCode}</p>
    </div>
  )
}
