import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { friendlyError } from '../utils/errors'

// Runs one change at a time, shows a toast, and blocks double clicks.
export default function useAction() {
  const [busy, setBusy] = useState(null)
  const running = useRef(false)

  async function run(key, action, success) {
    if (running.current) return false
    running.current = true
    setBusy(key)
    try {
      await action()
      if (success) toast.success(success)
      return true
    } catch (error) {
      toast.error(friendlyError(error))
      return false
    } finally {
      running.current = false
      setBusy(null)
    }
  }
  return { busy, run }
}
