import { useEffect, useState } from 'react'

const TYPING_MS = 300

/** The value once it has stopped changing for a moment, so typing does not ask for every letter. */
export function useSettled<T>(value: T): T {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), TYPING_MS)
    return () => clearTimeout(timer)
  }, [value])
  return settled
}
