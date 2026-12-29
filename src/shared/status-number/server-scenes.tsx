import type { Scene } from './digits'
import { around, play, type Frame } from './motion'
import styles from './status-number.module.css'

/** The number breaks in two and the top slides off, showing a red core. */
const broken: Scene = (d, id) => (
  <>
    <clipPath id={`${id}a`}>
      <path d="M-80 82L320 18V-80H-80Z" />
    </clipPath>
    <clipPath id={`${id}b`}>
      <path d="M-80 81.4L320 17.4V180H-80Z" />
    </clipPath>
    <g clipPath={`url(#${id}a)`}>{d.all(styles.red)}</g>
    <g clipPath={`url(#${id}b)`}>{d.all()}</g>
    <g
      {...play(
        [
          [0],
          [0.16],
          [0.22, -3, 0.48],
          [0.3, -3, 0.48],
          [0.5, -20, 3.2],
          [0.72, -22, 3.52],
          [0.92],
          [1],
        ],
        9,
        4,
      )}
    >
      <g clipPath={`url(#${id}a)`}>{d.all(styles.thinCutOut)}</g>
    </g>
  </>
)

/** Still a drawing. The 5 is put in place, then taken out again. */
const blueprint: Scene = (d) => {
  const dashes = () =>
    play(
      [
        { offset: 0, strokeDashoffset: 0 },
        { offset: 1, strokeDashoffset: -27 },
      ],
      6,
      0,
      { easing: 'linear' },
    )
  return (
    <>
      <path
        className={styles.guide}
        d={`M-900 0H1100M-900 100H1100M4.6-900V1100M${d.width - 2}-900V1100`}
      />
      {[0, 1, 2].map((index) => d.one(index, { className: styles.dashed, ...dashes() }))}
      <g
        {...around(
          '37px 50px',
          play(
            [
              [0, -10, -44, -12, 1, 0],
              [0.1, -10, -40, -12],
              [0.36],
              [0.7],
              [0.9, -10, -40, -12],
              [1, -10, -44, -12, 1, 0],
            ],
            11,
            2,
          ),
        )}
      >
        {d.one(0, { className: styles.redSolid })}
      </g>
    </>
  )
}

/** The number splits and a red messenger runs between the halves. */
const split: Scene = (d, id) => {
  const c = d.center(1)
  const half = (side: 1 | -1): Frame[] => [
    [0],
    [0.1],
    [0.24, side * 19],
    [0.8, side * 19],
    [0.93],
    [1],
  ]
  return (
    <>
      <clipPath id={`${id}a`}>
        <rect x="-60" y="-20" width={60 + c} height="140" />
      </clipPath>
      <clipPath id={`${id}b`}>
        <rect x={c} y="-20" width="300" height="140" />
      </clipPath>
      <g {...play(half(-1), 10, 2)}>
        <g clipPath={`url(#${id}a)`}>{d.all()}</g>
      </g>
      <g {...play(half(1), 10, 2)}>
        <g clipPath={`url(#${id}b)`}>{d.all()}</g>
      </g>
      <circle
        cx={c}
        cy="50"
        r="7"
        className={styles.red}
        {...around(
          `${c}px 50px`,
          play(
            [
              [0, 0, 0, 0, 0, 0],
              [0.2, 0, 0, 0, 0, 0],
              [0.27],
              [0.33, -28],
              [0.35, -29, 0, 0, '.8,1.1'],
              [0.45, 28],
              [0.47, 29, 0, 0, '.8,1.1'],
              [0.57, -28],
              [0.59, -29, 0, 0, '.8,1.1'],
              [0.7],
              [0.77, 0, 0, 0, 0, 0],
              [1, 0, 0, 0, 0, 0],
            ],
            10,
            3,
          ),
        )}
      />
    </>
  )
}

/** A crane lifts the 0 out, lets it swing and puts it back. */
const crane: Scene = (d) => {
  const c = d.center(1)
  return (
    <>
      {d.one(0)}
      {d.one(2)}
      <g {...play([[0], [0.1], [0.34, 0, -27], [0.64, 0, -27], [0.9], [1]], 13, 2)}>
        <g
          {...around(
            `${c}px -150px`,
            play(
              [
                [0],
                [0.14],
                [0.26, 0, 0, 1.6],
                [0.38, 0, 0, -2.8],
                [0.5, 0, 0, 2.6],
                [0.62, 0, 0, -1.8],
                [0.74, 0, 0, 0.8],
                [0.86],
                [1],
              ],
              13,
              3,
            ),
          )}
        >
          <path className={styles.cable} d={`M${c}-900V-9`} />
          <path className={styles.cable} d={`M${c - 13} 6L${c}-10L${c + 13} 6`} />
          {d.one(1)}
          <circle cx={c} cy="-11" r="5" className={styles.red} />
        </g>
      </g>
    </>
  )
}

/** Fills up like a progress bar that slows down and never finishes. */
const slow: Scene = (d, id) => {
  const w = d.width
  const fill = () =>
    play(
      [[0], [0.2, w * 0.42], [0.4, w * 0.66], [0.62, w * 0.8], [0.84, w * 0.85], [0.96], [1]],
      14,
      3,
    )
  return (
    <>
      <clipPath id={id}>
        <rect x="-300" y="-10" width="300" height="130" {...fill()} />
      </clipPath>
      {d.all(styles.outline)}
      <g clipPath={`url(#${id})`}>{d.all()}</g>
      <path className={styles.line} d="M0-10V110" {...fill()} />
    </>
  )
}

export const serverScenes: Record<number, Scene> = {
  500: broken,
  501: blueprint,
  502: split,
  503: crane,
  504: slow,
}
