import { useMutation, type UseMutationOptions } from '@tanstack/react-query'
import { useRef } from 'react'

/** A dialog takes this long to close after saving, and its button can still be pressed. */
const CLOSING_MS = 500

/**
 * `useMutation` that ignores calls while one is on its way or has just worked. `isPending` is not enough: it only
 * changes on the next render, so a double click would send twice.
 */
export function useSingleMutation<R, V = void>(options: UseMutationOptions<R, Error, V>) {
  const running = useRef(false)
  const mutation = useMutation(options)
  const mutate = (values: V) => {
    if (running.current) return
    running.current = true
    mutation.mutate(values, {
      onError: () => {
        running.current = false
      },
      onSuccess: () => {
        setTimeout(() => {
          running.current = false
        }, CLOSING_MS)
      },
    })
  }
  return { ...mutation, mutate }
}
