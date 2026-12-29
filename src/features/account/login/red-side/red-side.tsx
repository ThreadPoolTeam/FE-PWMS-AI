import { useTranslation } from 'react-i18next'
import styles from './red-side.module.css'
import { useLiquid } from './use-liquid'

type RedSideProps = {
  side: 'left' | 'right'
  /** The server is answering: the edge between red and white sways. */
  busy: boolean
  /** Signed in: red and white mix and fade into the white of the app. */
  entering: boolean
}

export function RedSide({ side, busy, entering }: RedSideProps) {
  const { t } = useTranslation()
  const { canvas, circle } = useLiquid(entering ? 'mixed' : busy ? 'stirring' : 'apart')

  return (
    <div className={styles.side} data-side={side} data-entering={entering}>
      {/* useLiquid switches data-active on and off. */}
      <canvas ref={canvas} className={styles.liquid} data-active="false" aria-hidden />
      <div className={styles.track} aria-hidden>
        <div ref={circle} className={styles.circle} />
      </div>
      <div className={styles.track} aria-hidden>
        <div className={styles.brand}>
          <strong>{t('landing.brand')}</strong>
          <span>{t('login.tagline')}</span>
        </div>
      </div>
      {entering && (
        <output className={styles.welcome}>
          <strong aria-hidden>{t('landing.brand')}</strong>
          {t('login.done')}
        </output>
      )}
    </div>
  )
}
