import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useMatch } from 'react-router'
import styles from './landing-page.module.css'
import { createContainerFrames } from '@/features/landing/motion/container-frames'
import { pageTop } from '@/features/landing/motion/dom'
import { createStage } from '@/features/landing/motion/stage'
import { Cargo } from '@/features/landing/sections/cargo'
import { Closing } from '@/features/landing/sections/closing'
import { Faq } from '@/features/landing/sections/faq'
import { Features } from '@/features/landing/sections/features'
import { Hero } from '@/features/landing/sections/hero'
import { LandingFooter } from '@/features/landing/sections/landing-footer'
import { LandingHeader } from '@/features/landing/sections/landing-header'
import { Process } from '@/features/landing/sections/process'
import type { JumpTo } from '@/features/landing/sections/section-ids'

/** Public page that introduces the product. Its look is separate from the app, see design.md. */
export function LandingPage() {
  const { t } = useTranslation()
  /** The login opens as a dialog over this page. */
  const covered = useMatch('/login') !== null
  const root = useRef<HTMLDivElement>(null)
  const [stage] = useState(createStage)
  const [frames] = useState(() => createContainerFrames(stage.request))

  useEffect(() => {
    if (!root.current) return
    const stopStage = stage.start(root.current)
    const stopFrames = frames.start()
    return () => {
      stopFrames()
      stopStage()
    }
  }, [stage, frames])

  useEffect(() => {
    if (covered) return
    const previous = document.title
    document.title = t('landing.pageTitle')
    // The page loads after the browser has already looked for the linked part.
    if (window.location.hash)
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
    return () => {
      document.title = previous
    }
  }, [t, covered])

  const jumpTo = useCallback<JumpTo>(
    (event) => {
      const { hash } = event.currentTarget
      const target = document.getElementById(hash.slice(1))
      if (!target) return

      event.preventDefault()
      if (target instanceof HTMLDetailsElement) target.open = true
      // Keeps the router's own state, which it needs for the back button.
      window.history.replaceState(window.history.state, '', hash)
      target.tabIndex = -1
      target.focus({ preventScroll: true })
      stage.scrollTo(pageTop(target) - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0))
    },
    [stage],
  )

  return (
    <>
      <div ref={root} id="top" className={styles.page} inert={covered}>
        <LandingHeader stage={stage} onJump={jumpTo} />
        <main>
          <Hero stage={stage} frames={frames} onJump={jumpTo} />
          <Features stage={stage} />
          <Cargo stage={stage} />
          <Process stage={stage} />
          <Faq stage={stage} />
          <Closing stage={stage} frames={frames} />
        </main>
        <LandingFooter onJump={jumpTo} />
      </div>
      <Outlet />
    </>
  )
}
