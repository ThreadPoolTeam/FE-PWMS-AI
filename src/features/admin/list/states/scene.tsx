import { Button } from 'antd'
import { useId, type CSSProperties } from 'react'
import { play, type Frame } from '@/shared/status-number/motion'
import { letters } from '@/shared/letters'
import styles from './scene.module.css'

const WIDTH = 270
const MIDDLE = WIDTH / 2

type SceneProps = {
  kind: 'filtered' | 'search' | 'failed'
  /** The searched words, drawn faintly for `search`. */
  word?: string
  title: string
  description: string
  action?: { label: string; run: () => void }
}

/** Fills a card that has nothing to list, with a picture that acts out why. */
export function Scene({ kind, word = '', title, description, action }: SceneProps) {
  return (
    <div className={styles.scene} role={kind === 'failed' ? 'alert' : 'status'}>
      <svg className={styles.picture} viewBox={`-20 -30 ${WIDTH + 40} 160`} aria-hidden>
        {kind === 'filtered' && <Filtered />}
        {kind === 'search' && <Searching word={word} />}
        {kind === 'failed' && <Stuck />}
      </svg>
      <h2>{title}</h2>
      <p>{description}</p>
      {action && <Button onClick={action.run}>{action.label}</Button>}
    </div>
  )
}

function Word({ children, className }: { children: string; className?: string }) {
  return (
    <text x={MIDDLE} y="100" textAnchor="middle" className={className}>
      {children}
    </text>
  )
}

/** The number passes a red line. Beyond it only the outline is left. */
function Filtered() {
  const id = useId()
  const frames: Frame[] = [
    [0, -48],
    [0.12, -48],
    [0.48, 48],
    [0.64, 48],
    [1, -48],
  ]
  return (
    <g transform={`translate(${MIDDLE} 50) scale(.8) translate(${-MIDDLE} -50)`}>
      <clipPath id={`${id}a`}>
        <rect x="-300" y="-20" width={300 + MIDDLE} height="140" />
      </clipPath>
      <clipPath id={`${id}b`}>
        <rect x={MIDDLE} y="-20" width="400" height="140" />
      </clipPath>
      <g clipPath={`url(#${id}a)`}>
        <g {...play(frames, 11, 2)}>
          <Word>0</Word>
        </g>
      </g>
      <g clipPath={`url(#${id}b)`}>
        <g {...play(frames, 11, 2)}>
          <Word className={styles.outline}>0</Word>
        </g>
      </g>
      <path className={styles.line} d={`M${MIDDLE}-16V116`} />
    </g>
  )
}

const STEPS = 32
const LENS_PATH = Array.from({ length: STEPS + 1 }, (_, step) => {
  const angle = (step / STEPS) * 2 * Math.PI
  return [MIDDLE + Math.sin(angle) * WIDTH * 0.38, 50 + Math.sin(angle * 2) * 15] as const
})
const lens = (transform: (x: number, y: number) => string) =>
  LENS_PATH.map(([x, y], step) => ({ offset: step / STEPS, transform: transform(x, y) }))

/** A magnifier drifts over the faded words. */
function Searching({ word }: { word: string }) {
  const id = useId()
  const shown = letters(word)
  const text = shown.length > 7 ? `${shown.slice(0, 6).join('')}…` : word
  const size = { fontSize: Math.min(110, 420 / Math.max(3, text.length)) } as CSSProperties
  const slow = { easing: 'linear' }
  return (
    <g style={size}>
      <clipPath id={id}>
        <circle
          r="37"
          {...play(
            lens((x, y) => `translate(${x}px,${y}px)`),
            15,
            3,
            slow,
          )}
        />
      </clipPath>
      <Word className={styles.faded}>{text}</Word>
      <g clipPath={`url(#${id})`}>
        <rect x="-90" y="-90" width={WIDTH + 180} height="290" className={styles.paper} />
        <g
          {...play(
            lens((x, y) => `translate(${x}px,${y}px) scale(1.22) translate(${-x}px,${-y}px)`),
            15,
            3,
            slow,
          )}
        >
          <Word>{text}</Word>
        </g>
      </g>
      <g
        {...play(
          lens((x, y) => `translate(${x}px,${y}px)`),
          15,
          3,
          slow,
        )}
      >
        <path d="M29 29L50 50" className={styles.handle} />
        <circle r="37" className={styles.line} />
      </g>
    </g>
  )
}

/** Ink fills the number, gets stuck near the end, shakes and falls back. */
function Stuck() {
  const id = useId()
  const stops: [number, number][] = [
    [0, 0],
    [0.08, 0],
    [0.3, 0.52],
    [0.44, 0.72],
    [0.49, 0.66],
    [0.55, 0.73],
    [0.61, 0.67],
    [0.67, 0.7],
    [0.88, 0],
    [1, 0],
  ]
  const frames: Frame[] = stops.map(([at, part]) => [at, part * WIDTH])
  return (
    <>
      <clipPath id={id}>
        <rect x="-400" y="-10" width="400" height="130" {...play(frames, 9, 3)} />
      </clipPath>
      <Word className={styles.outline}>87%</Word>
      <g clipPath={`url(#${id})`}>
        <Word>87%</Word>
      </g>
      <path className={styles.line} d="M0-14V114" {...play(frames, 9, 3)} />
    </>
  )
}
