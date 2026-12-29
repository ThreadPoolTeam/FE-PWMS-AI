import type { Scene } from './digits'
import { around, play } from './motion'
import styles from './status-number.module.css'

/** Two versions of one number drift apart and overlap again. */
const twoVersions: Scene = (d) => {
  const alternate = { alternate: true }
  return (
    <>
      <g
        {...play(
          [[0, -9, -7], [0.12, -9, -7], [0.45], [0.55], [0.88, 9, 7], [1, 9, 7]],
          7,
          0,
          alternate,
        )}
      >
        {d.all(styles.red)}
      </g>
      <g className={styles.multiply}>
        <g
          {...play(
            [[0, 5, 4], [0.12, 5, 4], [0.45], [0.55], [0.88, -5, -4], [1, -5, -4]],
            7,
            0,
            alternate,
          )}
        >
          {d.all()}
        </g>
      </g>
    </>
  )
}

/** Strips are pulled out one by one, leaving a faint trace. */
const removed: Scene = (d, id) => (
  <>
    {d.all(styles.muted)}
    {Array.from({ length: 11 }, (_, row) => (
      <g
        key={row}
        {...play(
          [
            [0],
            [0.1 + row * 0.022],
            [0.3 + row * 0.022, row % 2 ? -90 : 90, 0, 0, 1, 0],
            [0.6 + row * 0.018, row % 2 ? 90 : -90, 0, 0, 1, 0],
            [0.76 + row * 0.018],
            [1],
          ],
          12,
          0,
        )}
      >
        <clipPath id={`${id}${row}`}>
          <rect x="-20" y={row * 9.6 - 3} width={d.width + 40} height="9.9" />
        </clipPath>
        <g clipPath={`url(#${id}${row})`}>{d.all()}</g>
      </g>
    ))}
  </>
)

/** The last digit swells and squeezes the others. */
const tooBig: Scene = (d) => (
  <>
    <g
      {...around(
        '4px 100px',
        play([[0], [0.12], [0.46, 0, 0, 0, '.78,1'], [0.62, 0, 0, 0, '.76,1'], [0.86], [1]], 9, 2),
      )}
    >
      {d.one(0)}
      {d.one(1)}
    </g>
    <g
      {...around(
        `${d.width - 4}px 72px`,
        play([[0], [0.12], [0.46, 0, 0, 0, 1.36], [0.62, 0, 0, 0, 1.4], [0.86], [1]], 9, 2),
      )}
    >
      {d.one(2, { className: styles.red })}
    </g>
  </>
)

/** A red scan line turns the number into a barcode and back. */
const barcode: Scene = (d, id) => {
  const widths = [5, 2, 3, 2, 7, 2, 2, 4, 3, 2]
  const gaps = [3, 2, 4, 2, 3]
  const bars: { x: number; width: number }[] = []
  for (let x = -1.2, index = 0; x < d.width; index++) {
    const width = widths[index % 10] ?? 2
    bars.push({ x, width })
    x += width + (gaps[index % 5] ?? 2)
  }
  const end = d.width + 12
  const scan = () => play([[0], [0.08], [0.42, end], [0.56, end], [0.9], [1]], 11, 2)

  return (
    <>
      <mask
        id={`${id}m`}
        maskUnits="userSpaceOnUse"
        x="-10"
        y="-10"
        width={d.width + 20}
        height="130"
      >
        {bars.map(({ x, width }) => (
          <rect key={x} x={x} y="-10" width={width} height="130" fill="#fff" />
        ))}
      </mask>
      <clipPath id={`${id}a`}>
        <rect x="-6" y="-10" width="300" height="130" {...scan()} />
      </clipPath>
      <clipPath id={`${id}b`}>
        <rect x="-306" y="-10" width="300" height="130" {...scan()} />
      </clipPath>
      <g clipPath={`url(#${id}a)`}>{d.all()}</g>
      <g clipPath={`url(#${id}b)`}>
        <g mask={`url(#${id}m)`}>{d.all()}</g>
      </g>
      <path className={styles.line} d="M-6-14V114" {...scan()} />
    </>
  )
}

/** A red pen circles the last digit, the way a teacher marks a mistake. */
const circled: Scene = (d) => (
  <>
    {d.one(0)}
    {d.one(1)}
    <g
      {...around(
        `${d.center(2)}px 50px`,
        play([[0], [0.42], [0.48, 0, 0, -4], [0.56, 0, 0, 3], [0.64], [1]], 8, 0),
      )}
    >
      {d.one(2)}
    </g>
    <g transform={`translate(${d.center(2) - 184})`}>
      <path
        className={styles.pen}
        pathLength="1"
        d="M196-13C160-20 138 14 139 54 140 96 166 119 192 114 224 107 236 72 229 36 223 4 203-14 176-10 160-7 149 4 143 18"
        {...play(
          [
            { offset: 0, strokeDashoffset: 1.02, opacity: 1 },
            { offset: 0.1, strokeDashoffset: 1.02, opacity: 1 },
            { offset: 0.42, strokeDashoffset: 0, opacity: 1 },
            { offset: 0.8, strokeDashoffset: 0, opacity: 1 },
            { offset: 0.93, strokeDashoffset: 0, opacity: 0 },
            { offset: 1, strokeDashoffset: 0, opacity: 0 },
          ],
          8,
          2,
        )}
      />
    </g>
  </>
)

/** Copies queue up behind the number and move forward one at a time. */
const queue: Scene = (d) => (
  <g transform="translate(-14,12)">
    {[5, 4, 3, 2, 1].map((place, index) => {
      const shown = index ? 1 : 0
      return (
        <g key={place} transform={`translate(${place * 6},${place * -6.5})`}>
          <g
            {...play(
              [
                [0, 0, 0, 0, 1, shown],
                [0.3, 0, 0, 0, 1, shown],
                [1, -6, 6.5],
              ],
              3.2,
              index ? 0 : 2,
            )}
          >
            {d.all(styles.paper)}
          </g>
        </g>
      )
    })}
    {d.all(styles.cutOut)}
  </g>
)

/** The server understood the request but not what was in it. */
export const contentScenes: Record<number, Scene> = {
  409: twoVersions,
  410: removed,
  413: tooBig,
  415: barcode,
  422: circled,
  429: queue,
}
