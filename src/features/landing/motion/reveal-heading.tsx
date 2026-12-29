import { Fragment, useEffect, useRef } from 'react'
import { pageTop, styleWriter } from './dom'
import { easeOut } from './math'
import styles from './reveal-heading.module.css'
import type { Stage } from './stage'

/** A section heading whose words rise into place as it scrolls in. `\n` breaks the line. */
export function RevealHeading({ stage, text }: { stage: Stage; text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const heading = ref.current
    if (!heading) return

    const words = [...heading.querySelectorAll<HTMLElement>('[data-word]')].map(styleWriter)
    let top = 0
    return stage.add({
      element: heading,
      measure: () => {
        top = pageTop(heading)
      },
      update: ({ scroll, height, reduced }) => {
        const position = (top - scroll) / height
        words.forEach((word, index) => {
          const shown = reduced ? 1 : easeOut((0.96 - position - index * 0.022) / 0.3)
          word.transform(shown < 1 ? `translateY(${((1 - shown) * 125).toFixed(1)}%)` : '')
        })
      },
    })
  }, [stage, text])

  return (
    <h2 ref={ref}>
      {text.split('\n').map((line, index) => (
        <Fragment key={line}>
          {index > 0 && <br />}
          {line.split(' ').map((word, position) => (
            // The same word can appear twice in a line.
            <Fragment key={`${position}-${word}`}>
              {position > 0 && ' '}
              <span className={styles.word}>
                <span data-word>{word}</span>
              </span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </h2>
  )
}
