import { createContext } from 'react'

/** Where a page puts controls into the header of the app. Null when there is no such header. */
export const HeaderSlot = createContext<HTMLElement | null>(null)
