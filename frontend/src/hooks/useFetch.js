import { useCallback, useEffect, useRef, useState } from 'react'

// Loads data, ignores stale answers, and can poll while the tab is visible.
export default function useFetch(fetcher, { key = '', interval = 0 } = {}) {
  const [state, setState] = useState({ data: undefined, error: null, loading: true })
  const fetcherRef = useRef(fetcher)
  const latest = useRef(0)
  fetcherRef.current = fetcher

  const reload = useCallback(async () => {
    const call = ++latest.current
    try {
      const data = await fetcherRef.current()
      if (call === latest.current) setState({ data, error: null, loading: false })
    } catch (error) {
      // Keep the old data if a background refresh fails.
      if (call === latest.current) setState((s) => ({ data: s.data, error, loading: false }))
    }
  }, [])

  useEffect(() => {
    setState({ data: undefined, error: null, loading: true })
    reload()
    return () => { latest.current++ }
  }, [key, reload])

  useEffect(() => {
    if (!interval) return undefined
    const timer = setInterval(() => { if (!document.hidden) reload() }, interval)
    return () => clearInterval(timer)
  }, [interval, reload])

  return { ...state, reload }
}
