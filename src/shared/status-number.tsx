import { useId, type CSSProperties, type ReactNode } from 'react'
import styles from './status-number.module.css'

/** Digit widths of Be Vietnam Pro Bold when digits are 100 units tall. */
const DIGIT_WIDTHS = [93.3, 57.5, 88.5, 90.7, 96, 90.9, 93.3, 79.7, 89, 93.3]

function layOut(digits: string[]) {
  let width = 0
  const lefts = digits.map((digit) => {
    const left = width
    width += (DIGIT_WIDTHS[Number(digit)] ?? 90) - 2
    return left
  })
  return { lefts, width }
}

/** A large HTTP status code. 403, 404 and 500 act out what went wrong. Decorative only. */
export function StatusNumber({ status }: { status: number }) {
  const id = useId()
  const digits = String(status).split('')
  const { lefts, width } = layOut(digits)

  const number = (className?: string) =>
    digits.map((digit, index) => (
      <text key={lefts[index]} x={lefts[index]} y="100" className={className}>
        {digit}
      </text>
    ))

  return (
    <svg
      className={styles.number}
      viewBox={`0 0 ${width} 100`}
      style={{ '--width': width } as CSSProperties}
      aria-hidden
    >
      {status === 403 && <Barrier width={width}>{number()}</Barrier>}
      {status === 404 && <Lens id={id} width={width} number={number} />}
      {status === 500 && <Fracture id={id} number={number} />}
      {![403, 404, 500].includes(status) && number()}
    </svg>
  )
}

type SceneProps = { id: string; number: (className?: string) => ReactNode }

function Barrier({ width, children }: { width: number; children: ReactNode }) {
  return (
    <>
      {children}
      <g className={styles.barrier}>
        <rect x="-18" y="46.5" width={width + 38} height="15" rx="5" className={styles.white} />
        <rect x="-16" y="49" width={width + 34} height="10" rx="3" className={styles.red} />
      </g>
      <rect x="-28" y="36" width="20" height="72" rx="6" className={styles.white} />
      <rect x="-26" y="38" width="16" height="66" rx="4" />
    </>
  )
}

function Lens({ id, width, number }: SceneProps & { width: number }) {
  return (
    <g className={styles.lens} style={{ '--reach': `${width * 0.38}px` } as CSSProperties}>
      <clipPath id={id}>
        <circle cx={width / 2} cy="50" r="37" className={styles.lensMove} />
      </clipPath>
      {number(styles.muted)}
      <g clipPath={`url(#${id})`}>
        <rect x="-90" y="-90" width={width + 180} height="290" className={styles.white} />
        <g className={styles.magnified} style={{ transformOrigin: `${width / 2}px 50px` }}>
          {number()}
        </g>
      </g>
      <g className={styles.lensMove}>
        <g transform={`translate(${width / 2} 50)`}>
          <path d="M28 28L51 51" className={styles.handleGap} />
          <path d="M29 29L50 50" className={styles.handle} />
          <circle r="37" className={styles.ring} />
        </g>
      </g>
    </g>
  )
}

function Fracture({ id, number }: SceneProps) {
  return (
    <>
      <clipPath id={`${id}top`}>
        <path d="M-80 82L320 18V-80H-80Z" />
      </clipPath>
      <clipPath id={`${id}bottom`}>
        <path d="M-80 81.4L320 17.4V180H-80Z" />
      </clipPath>
      <g clipPath={`url(#${id}top)`}>{number(styles.red)}</g>
      <g clipPath={`url(#${id}bottom)`}>{number()}</g>
      <g className={styles.slide}>
        <g clipPath={`url(#${id}top)`}>{number(styles.outlined)}</g>
      </g>
    </>
  )
}
