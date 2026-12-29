import { memo, useId, type CSSProperties } from 'react'
import { accessScenes } from './access-scenes'
import { contentScenes } from './content-scenes'
import { layOut } from './digits'
import { play } from './motion'
import { serverScenes } from './server-scenes'
import styles from './status-number.module.css'

const scenes = { ...accessScenes, ...contentScenes, ...serverScenes }

type StatusNumberProps = { status: number | 'offline' }

/** A large HTTP status code that acts out what went wrong. Decorative only. */
// Memoized because a new render would restart the animation.
export const StatusNumber = memo(function StatusNumber({ status }: StatusNumberProps) {
  const id = useId()
  if (status === 'offline') return <Offline />

  const digits = layOut(status)
  const scene = scenes[status]

  return (
    <svg
      className={styles.number}
      viewBox={`0 0 ${digits.width} 100`}
      style={{ '--width': digits.width } as CSSProperties}
      aria-hidden
    >
      {scene ? scene(digits, id) : digits.all()}
    </svg>
  )
})

/** Letters fade from last to first, the O turns red, then all light up again. */
function Offline() {
  const [ink, faded, red] = ['var(--pw-ink)', 'var(--pw-number-muted)', 'var(--pw-red)']
  return (
    <svg
      className={styles.number}
      viewBox="0 0 456 100"
      style={{ '--width': 228 } as CSSProperties}
      aria-hidden
    >
      <text x="228" y="100" textAnchor="middle">
        {'Offline'.split('').map((letter, index) => {
          const off = index ? faded : red
          const start = 0.08 + (6 - index) * 0.06
          const frames = [
            { offset: 0, fill: ink },
            { offset: start, fill: ink },
            { offset: start + 0.08, fill: off },
            { offset: 0.72 + index * 0.02, fill: off },
            { offset: 0.8 + index * 0.02, fill: ink },
            { offset: 1, fill: ink },
          ]
          return (
            <tspan key={index} {...play(frames, 10, 2)}>
              {letter}
            </tspan>
          )
        })}
      </text>
    </svg>
  )
}
