import { useEffect, useRef, useState } from 'react'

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

// The current time, refreshed every `ms` milliseconds (for clocks and "waiting for 5 min").
export function useNow(ms = 30000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}
