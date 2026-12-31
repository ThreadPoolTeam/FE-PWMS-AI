import { useState } from 'react'
import { toQuery } from '@/shared/http'
import { letters } from '@/shared/letters'
import styles from './person.module.css'

const COLORS = ['peach', 'green', 'blue', 'purple', 'yellow']

/** The same person always gets the same color. */
function colorOf(name: string): string {
  const sum = Array.from(name).reduce((total, letter) => total + (letter.codePointAt(0) ?? 0), 0)
  return `var(--pw-avatar-${COLORS[sum % COLORS.length]})`
}

/** The last two words, because the given name comes last in Vietnamese. */
function initials(name: string): string {
  const words = name.trim().split(/\s+/)
  return words
    .slice(-2)
    .map((word) => letters(word)[0]?.toUpperCase())
    .join('')
}

type AvatarProps = {
  name: string
  userId?: string
  size?: 'small' | 'normal' | 'large'
  /** Shows a new picture at once instead of the one the browser already has. */
  version?: number
}

/** Pass `userId` only when the person has a picture. */
export function Avatar({ name, userId, size = 'normal', version }: AvatarProps) {
  const picture = userId && `/api/v1/users/${userId}/avatar${toQuery({ v: version })}`
  const [broken, setBroken] = useState<string>()
  return (
    <span
      className={styles.avatar}
      data-size={size}
      data-face
      style={{ background: colorOf(name) }}
      aria-hidden
    >
      {picture && picture !== broken ? (
        <img src={picture} alt="" onError={() => setBroken(picture)} />
      ) : (
        initials(name)
      )}
    </span>
  )
}

type PersonProps = { name: string; note?: string; userId?: string }

export function Person({ name, note, userId }: PersonProps) {
  return (
    <span className={styles.person}>
      <Avatar name={name} userId={userId} />
      <span className={styles.text}>
        <b>{name}</b>
        {note && <small>{note}</small>}
      </span>
    </span>
  )
}
