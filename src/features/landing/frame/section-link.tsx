import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { JumpTo } from '@/features/landing/section-ids'

type SectionLinkProps = {
  /** An id on the landing page. */
  to: string
  /** Left out on other pages, where the link opens the landing page first. */
  onJump?: JumpTo
  current?: boolean
  className?: string
  children: ReactNode
}

/** A link to a part of the landing page that works from every public page. */
export const SectionLink = ({ to, onJump, current, className, children }: SectionLinkProps) =>
  onJump ? (
    <a className={className} href={`#${to}`} onClick={onJump} aria-current={current || undefined}>
      {children}
    </a>
  ) : (
    <Link className={className} to={{ pathname: '/landing', hash: to }}>
      {children}
    </Link>
  )
