import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import styles from './turnstile.module.css'

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
/** Public by design. Without it, as in development, the check is left out. */
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY
/** The backend decides what happens without a token, so a check that hangs must not block anybody. */
const PATIENCE_MS = 10_000
/** Cloudflare's wide frame is never narrower, so smaller phones get the compact one. */
const WIDE_FRAME_PX = 300

type Widget = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: Widget
  }
}

let loading: Promise<Widget | undefined> | undefined

function load(): Promise<Widget | undefined> {
  loading ??= new Promise<Widget | undefined>((resolve) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.async = true
    script.addEventListener('load', () => resolve(window.turnstile))
    script.addEventListener('error', () => {
      script.remove()
      loading = undefined // The next form tries again.
      resolve(undefined)
    })
    document.head.append(script)
  })
  return loading
}

export type TurnstileHandle = {
  /** The answer of the check, or nothing when it failed or never loaded. */
  token: () => Promise<string | undefined>
  /** Each token works once, so every attempt needs a new one. */
  renew: () => void
}

/** Cloudflare's check that a person is logging in. Most people only see it tick itself. */
export function Turnstile({ ref }: { ref: Ref<TurnstileHandle> }) {
  const place = useRef<HTMLDivElement>(null)
  const widget = useRef<{ api: Widget; id: string }>(undefined)
  const answer = useRef<{ token?: string; settled: boolean }>({ settled: false })
  const waiting = useRef<((token?: string) => void)[]>([])

  useEffect(() => {
    if (!SITE_KEY) return
    let gone = false
    const settle = (token?: string) => {
      answer.current = { token, settled: true }
      for (const resolve of waiting.current.splice(0)) resolve(token)
    }
    void load().then((api) => {
      if (gone || !place.current) return
      if (!api) {
        settle()
        return
      }
      const id = api.render(place.current, {
        sitekey: SITE_KEY,
        theme: 'light',
        size: place.current.clientWidth < WIDE_FRAME_PX ? 'compact' : 'flexible',
        language: 'vi',
        callback: settle,
        'error-callback': () => settle(),
        // Cloudflare fetches a new one by itself.
        'expired-callback': () => {
          answer.current = { settled: false }
        },
      })
      widget.current = { api, id }
    })
    return () => {
      gone = true
      if (widget.current) widget.current.api.remove(widget.current.id)
      widget.current = undefined
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      token: () => {
        if (!SITE_KEY || answer.current.settled) return Promise.resolve(answer.current.token)
        return new Promise((resolve) => {
          waiting.current.push(resolve)
          setTimeout(() => resolve(undefined), PATIENCE_MS)
        })
      },
      renew: () => {
        if (!widget.current) return
        answer.current = { settled: false }
        widget.current.api.reset(widget.current.id)
      },
    }),
    [],
  )

  return SITE_KEY ? <div ref={place} className={styles.place} /> : null
}
