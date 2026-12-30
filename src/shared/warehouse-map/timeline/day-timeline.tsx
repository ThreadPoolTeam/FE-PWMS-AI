import { CaretRightFilled, PauseOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import { useId, useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { formatDay, isToday } from '@/shared/date'
import { playSlide } from '@/shared/sound/sound'
import styles from './day-timeline.module.css'
import { CURVE_HEIGHT, curveHeight, curvePath, curvePoints, DAY_WIDTH } from './timeline-curve'
import { useTimelineMotion } from './use-timeline-motion'

type DayTimelineProps = {
  /** Oldest first, at least two. `filled` is the part of the floor in use, in percent. */
  days: { date: string; filled: number }[]
  index: number
  onChange: (index: number) => void
}

/** Picks the day a warehouse map shows, or plays through all of them. */
export function DayTimeline({ days, index, onChange }: DayTimelineProps) {
  const { t, i18n } = useTranslation()
  const clipId = useId()
  const pastRef = useRef<SVGRectElement>(null)
  const handleRef = useRef<HTMLDivElement>(null)
  const last = days.length - 1
  const points = curvePoints(days.map((day) => day.filled))
  const line = curvePath(points)
  const area = `${line}L${last * DAY_WIDTH} ${CURVE_HEIGHT}L0 ${CURVE_HEIGHT}Z`
  const shown = days[index]
  const shortName = (date: string) => (isToday(date) ? t('map.now') : formatDay(date))
  const name = shown ? (isToday(shown.date) ? t('map.today') : formatDay(shown.date)) : ''
  const percent = shown?.filled.toLocaleString(i18n.language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })

  const moveHandle = (position: number) => {
    pastRef.current?.setAttribute('width', String(position * DAY_WIDTH))
    handleRef.current?.style.setProperty('left', `${(position / last) * 100}%`)
    handleRef.current?.style.setProperty('--y', `${curveHeight(points, position)}px`)
  }
  const motion = useTimelineMotion({
    index,
    last,
    onMove: moveHandle,
    onChange: (day) => {
      playSlide(day / last)
      onChange(day)
    },
  })
  const placeAtStart = useRef(() => moveHandle(index))
  useLayoutEffect(() => placeAtStart.current(), [])

  const moveWithKeys = (event: KeyboardEvent) => {
    const day = {
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      Home: 0,
      End: last,
    }[event.key]
    if (day === undefined) return
    event.preventDefault()
    motion.jump(day)
  }

  return (
    <div className={styles.timeline} data-dragging={motion.dragging}>
      <Button
        className={styles.play}
        color="default"
        variant="solid"
        icon={motion.playing ? <PauseOutlined aria-hidden /> : <CaretRightFilled aria-hidden />}
        aria-label={t(motion.playing ? 'map.pause' : 'map.play')}
        onClick={motion.togglePlay}
      />
      <div>
        <div className={styles.summary}>
          <strong>{name}</strong>
          <span>{t('map.filled', { percent })}</span>
        </div>
        <div className={styles.track}>
          <svg
            viewBox={`0 0 ${last * DAY_WIDTH} ${CURVE_HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden
          >
            <clipPath id={clipId}>
              <rect ref={pastRef} y="-2" width="0" height="44" />
            </clipPath>
            <path className={styles.area} d={area} />
            <path className={styles.areaPast} d={area} clipPath={`url(#${clipId})`} />
            <path className={styles.line} d={line} />
            <path className={styles.linePast} d={line} clipPath={`url(#${clipId})`} />
          </svg>
          <div ref={handleRef} className={styles.handle} aria-hidden>
            <b>{shown && shortName(shown.date)}</b>
            <i />
          </div>
          {days.map((day, place) => (
            <span
              key={day.date}
              className={styles.day}
              style={{ left: `${(place / last) * 100}%` }}
              data-current={place === index}
              data-wide={place % 2 === 0 || place === last}
              data-narrow={place % 7 === 0 || place === last}
              aria-hidden
            >
              {shortName(day.date)}
            </span>
          ))}
          <input
            type="range"
            min={0}
            max={last}
            step="any"
            value={index}
            aria-label={t('map.day')}
            aria-valuetext={name}
            onChange={(event) => motion.aim(event.target.valueAsNumber)}
            onPointerDown={motion.press}
            onPointerUp={motion.release}
            onPointerCancel={motion.release}
            onKeyDown={moveWithKeys}
          />
        </div>
      </div>
    </div>
  )
}
