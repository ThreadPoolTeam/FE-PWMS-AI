import 'react'

declare module 'react' {
  interface CSSProperties {
    /** Our own CSS variables, passed from a component to its styles. */
    [name: `--${string}`]: string | number | undefined
  }
}
