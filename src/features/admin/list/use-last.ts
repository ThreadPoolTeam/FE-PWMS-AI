import { useState } from 'react'

/** The last id that was open. A drawer keeps showing it while it slides away. */
export function useLast(id: string | undefined): string | undefined {
  const [last, setLast] = useState(id)
  if (id && id !== last) setLast(id)
  return id ?? last
}
