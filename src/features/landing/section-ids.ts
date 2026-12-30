import type { MouseEvent } from 'react'

/** Sections that the header and the footer link to, in page order. */
export const SECTION_IDS = ['features', 'cargo', 'process', 'faq'] as const

export type SectionId = (typeof SECTION_IDS)[number]

/** Click handler for links to a part of this page. */
export type JumpTo = (event: MouseEvent<HTMLAnchorElement>) => void
