import { useEffect, useRef } from 'react'
import Button from './Button'

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', loading, onConfirm, onCancel }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onCancel() }}
      className="m-auto w-[min(90vw,24rem)] rounded-2xl bg-white p-6 text-chocolate backdrop:bg-chocolate/50">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-coffee">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>Go back</Button>
        <Button variant="danger" loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  )
}
