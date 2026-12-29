import type { Scene } from './digits'
import { around, play, type Frame } from './motion'
import styles from './status-number.module.css'

/** A corner of the last 0 is missing. The red piece tries to fit and backs off. */
const missingPiece: Scene = (d, id) => {
  const c = d.center(2)
  return (
    <>
      <clipPath id={`${id}a`}>
        <path clipRule="evenodd" d={`M-60-60H360V160H-60ZM${c}-20H360V38L${c} 52Z`} />
      </clipPath>
      <clipPath id={`${id}b`}>
        <path d={`M${c}-20H360V38L${c} 52Z`} />
      </clipPath>
      {d.one(0)}
      {d.one(1)}
      <g clipPath={`url(#${id}a)`}>{d.one(2)}</g>
      <g
        {...around(
          `${c + 24}px 22px`,
          play(
            [
              [0, 18, -17, 24],
              [0.14, 18, -17, 24],
              [0.34, 5, -4, 12],
              [0.42, 6, -5, 17],
              [0.5, 4, -3, 9],
              [0.58, 6, -5, 15],
              [0.66, 5, -4, 12],
              [0.86, 18, -17, 24],
              [1, 18, -17, 24],
            ],
            9,
            0,
          ),
        )}
      >
        <g clipPath={`url(#${id}b)`}>{d.one(2, { className: styles.red })}</g>
      </g>
    </>
  )
}

/** The ink drains until only the outline is left, then fills up again. */
const drained: Scene = (d, id) => (
  <>
    <clipPath id={id}>
      <rect
        x="-20"
        y="-4"
        width={d.width + 40}
        height="110"
        {...play([[0], [0.1], [0.62, 0, 106], [0.74, 0, 106], [0.94], [1]], 13, 2)}
      />
    </clipPath>
    {d.all(styles.outline)}
    <g clipPath={`url(#${id})`}>{d.all()}</g>
    <path
      className={styles.line}
      d={`M-8-3H${d.width + 8}`}
      {...play(
        [[0, 0, 0, 0, 1, 0], [0.1], [0.62, 0, 106], [0.74, 0, 106], [0.94], [1, 0, 0, 0, 1, 0]],
        13,
        2,
      )}
    />
  </>
)

/** A red barrier comes down across the number. */
const barrier: Scene = (d) => (
  <>
    {d.all()}
    <g
      {...around(
        '-18px 54px',
        play(
          [
            [0],
            [0.3],
            [0.36, 0, 0, -2.5],
            [0.41],
            [0.62, 0, 0, -13],
            [0.72, 0, 0, -13],
            [0.88],
            [0.92, 0, 0, -1.6],
            [0.96],
            [1],
          ],
          9,
          0,
        ),
      )}
    >
      <rect x="-18" y="46.5" width={d.width + 38} height="15" rx="5" className={styles.white} />
      <rect x="-16" y="49" width={d.width + 34} height="10" rx="3" className={styles.red} />
    </g>
    <rect x="-28" y="36" width="20" height="72" rx="6" className={styles.white} />
    <rect x="-26" y="38" width="16" height="66" rx="4" />
  </>
)

/** A magnifier searches the faded number along a figure eight. */
const magnifier: Scene = (d, id) => {
  const path = Array.from({ length: 33 }, (_, step) => {
    const angle = (step / 32) * 2 * Math.PI
    const x = (d.width / 2 + Math.sin(angle) * d.width * 0.38).toFixed(2)
    const y = (50 + Math.sin(angle * 2) * 15).toFixed(2)
    return { offset: step / 32, x, y }
  })
  const move = path.map(({ offset, x, y }) => ({ offset, transform: `translate(${x}px,${y}px)` }))
  const zoom = path.map(({ offset, x, y }) => ({
    offset,
    transform: `translate(${x}px,${y}px) scale(1.22) translate(-${x}px,-${y}px)`,
  }))
  const linear = { easing: 'linear' }

  return (
    <>
      <clipPath id={id}>
        <circle r="37" {...play(move, 15, 3, linear)} />
      </clipPath>
      {d.all(styles.muted)}
      <g clipPath={`url(#${id})`}>
        <rect x="-90" y="-90" width={d.width + 180} height="290" className={styles.white} />
        <g {...play(zoom, 15, 3, linear)}>{d.all()}</g>
      </g>
      <g {...play(move, 15, 3, linear)}>
        <path d="M28 28L51 51" className={styles.handGap} />
        <path d="M29 29L50 50" className={styles.hand} />
        <circle r="37" className={styles.ring} />
      </g>
    </>
  )
}

/** The 0 pushes the 5, gets squashed and bounces back. The 5 does not move. */
const pushed: Scene = (d) => (
  <>
    <g {...around('84px 100px', play([[0], [0.72], [0.77, -4, 0, -3], [0.88], [1]], 8, 0))}>
      {d.one(0)}
    </g>
    <g
      {...around(
        `${d.center(1) + 42}px 100px`,
        play(
          [
            [0],
            [0.1],
            [0.24, -7, 0, -4],
            [0.33, 7, 0, 2],
            [0.38, 7, 0, 0, '.84,1.05'],
            [0.5, -5, 0, -3],
            [0.58, 7, 0, 2],
            [0.63, 7, 0, 0, '.8,1.07'],
            [0.76, -7, 0, -3],
            [0.88],
            [1],
          ],
          8,
          4,
        ),
      )}
    >
      {d.one(1)}
    </g>
    {d.one(2, { className: styles.red })}
  </>
)

/** The last digit rolls from one style to the next and none is right. */
const wrongStyle: Scene = (d, id) => {
  const variants = [
    d.one(2),
    d.one(2, { className: styles.outline }),
    <g
      key="slanted"
      style={{ transformOrigin: `${d.center(2)}px 100px`, transform: 'skewX(-14deg)' }}
    >
      {d.one(2)}
    </g>,
    d.one(2, { className: styles.red, fontWeight: 400 }),
    <g key="striped" mask={`url(#${id}m)`}>
      {d.one(2)}
    </g>,
    d.one(2),
  ]
  const roll: Frame[] = [
    ...variants.flatMap((_, index): Frame[] => [
      [index / 6, 0, index * 150],
      [index / 6 + 0.115, 0, index * 150],
    ]),
    [1, 0, 750],
  ]
  return (
    <>
      <clipPath id={id}>
        <rect x={d.left(2) - 12} y="-14" width="150" height="130" />
      </clipPath>
      <mask
        id={`${id}m`}
        maskUnits="userSpaceOnUse"
        x={d.left(2) - 10}
        y="-10"
        width="120"
        height="120"
      >
        {Array.from({ length: 12 }, (_, row) => (
          <rect key={row} x={d.left(2) - 10} y={row * 10 - 4} width="120" height="6" fill="#fff" />
        ))}
      </mask>
      {d.one(0)}
      {d.one(1)}
      <g clipPath={`url(#${id})`}>
        <g {...play(roll, 15, 2)}>
          {variants.map((variant, index) => (
            <g key={index} transform={`translate(0,${index * -150})`}>
              {variant}
            </g>
          ))}
        </g>
      </g>
    </>
  )
}

/** The 0 is a clock. Its ink fades where the red hand has passed. */
const clock: Scene = (d, id) => {
  const c = d.center(1)
  const linear = { easing: 'linear' }
  return (
    <>
      {d.one(0)}
      <mask id={id} maskUnits="userSpaceOnUse" x={c - 62} y="-20" width="124" height="140">
        <circle
          cx={c}
          cy="50"
          r="40"
          fill="none"
          stroke="#fff"
          strokeWidth="80"
          pathLength="1"
          strokeDasharray="1 1"
          transform={`rotate(-90 ${c} 50)`}
          {...play(
            [
              { offset: 0, strokeDashoffset: 0 },
              { offset: 0.5, strokeDashoffset: -1 },
              { offset: 0.5, strokeDashoffset: 1 },
              { offset: 1, strokeDashoffset: 0 },
            ],
            24,
            0,
            linear,
          )}
        />
      </mask>
      {d.one(1, { className: styles.muted })}
      <g mask={`url(#${id})`}>{d.one(1)}</g>
      <g {...around(`${c}px 50px`, play([[0], [1, 0, 0, 720]], 24, 0, linear))}>
        <path d={`M${c} 56V6`} className={styles.handGap} style={{ strokeWidth: 9 }} />
        <path d={`M${c} 56V6`} className={styles.hand} />
      </g>
      <circle cx={c} cy="50" r="5.5" className={styles.red} />
      {d.one(2)}
    </>
  )
}

/** The request did not get through. */
export const accessScenes: Record<number, Scene> = {
  400: missingPiece,
  401: drained,
  403: barrier,
  404: magnifier,
  405: pushed,
  406: wrongStyle,
  408: clock,
}
