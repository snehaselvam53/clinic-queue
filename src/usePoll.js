import { useEffect, useRef } from 'react'

// Runs fn now and then every `ms` milliseconds. This is how screens update by themselves.
export function usePoll(fn, ms) {
  const latest = useRef(fn)
  latest.current = fn
  useEffect(() => {
    let alive = true
    const run = () => alive && latest.current()
    run()
    const id = setInterval(run, ms)
    return () => { alive = false; clearInterval(id) }
  }, [ms])
}
