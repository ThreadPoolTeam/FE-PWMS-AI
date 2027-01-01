import { useEffect, useState } from 'react'
import styles from './phone-input.module.css'

// One small file per flag, fetched the first time it is shown. A list of every flag would weigh far more.
const FLAGS = import.meta.glob<string>(
  '/node_modules/country-flag-icons/string/3x2/[A-Z][A-Z].js',
  {
    import: 'default',
  },
)
const loaded = new Map<string, string>()
const source = (code: string) => `/node_modules/country-flag-icons/string/3x2/${code}.js`

/** Drawn from SVG, because Windows shows flag emoji as two letters. Grey until it has loaded. */
export function Flag({ code }: { code: string }) {
  const [fetched, setFetched] = useState<{ code: string; svg: string }>()
  const svg = loaded.get(code) ?? (fetched?.code === code ? fetched.svg : undefined)
  useEffect(() => {
    if (loaded.has(code)) return
    let current = true
    void FLAGS[source(code)]?.().then((drawing) => {
      loaded.set(code, drawing)
      if (current) setFetched({ code, svg: drawing })
    })
    return () => {
      current = false
    }
  }, [code])

  return (
    <span className={styles.flag} aria-hidden>
      {svg && <img alt="" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} />}
    </span>
  )
}
