import { useSyncExternalStore } from 'react'
import { playKnock, playNote, type Knock, type Note } from './synth'

const STORAGE_KEY = 'pwms-sound'
/** Two sounds closer than this blur into noise. */
const MIN_GAP_MS = 40

const sounds = {
  tap: {
    notes: [
      { from: 208, to: 165, length: 0.11, volume: 0.3 },
      { from: 416, to: 350, length: 0.05, volume: 0.05 },
    ],
    knock: { frequency: 420, length: 0.03, volume: 0.16 },
  },
  tick: {
    notes: [{ from: 370, to: 330, length: 0.07, volume: 0.13 }],
    knock: { frequency: 500, length: 0.018, volume: 0.06 },
  },
  key: {
    notes: [{ from: 262, to: 235, length: 0.05, volume: 0.09 }],
    knock: { frequency: 480, length: 0.018, volume: 0.09 },
  },
  on: {
    notes: [
      { from: 330, length: 0.1, volume: 0.14 },
      { from: 440, at: 0.055, length: 0.15, volume: 0.13 },
    ],
  },
  off: {
    notes: [
      { from: 392, length: 0.09, volume: 0.12 },
      { from: 294, at: 0.055, length: 0.14, volume: 0.13 },
    ],
  },
  switchOn: {
    notes: [
      { from: 175, to: 131, length: 0.14, volume: 0.32 },
      { from: 349, at: 0.03, length: 0.12, volume: 0.06 },
    ],
    knock: { frequency: 400, length: 0.03, volume: 0.12 },
  },
  switchOff: {
    notes: [{ from: 147, to: 104, length: 0.14, volume: 0.32 }],
    knock: { frequency: 340, length: 0.03, volume: 0.12 },
  },
  open: { notes: [{ from: 262, to: 349, length: 0.16, volume: 0.11, attack: 0.02 }] },
  success: {
    notes: [
      { from: 392, length: 0.2, volume: 0.14 },
      { from: 523, at: 0.09, length: 0.24, volume: 0.13 },
      { from: 659, at: 0.18, length: 0.34, volume: 0.09 },
    ],
  },
  error: {
    notes: [
      { from: 233, to: 220, length: 0.2, volume: 0.24, attack: 0.012 },
      { from: 175, to: 165, at: 0.14, length: 0.28, volume: 0.24, attack: 0.012 },
    ],
  },
  warning: {
    notes: [
      { from: 392, length: 0.16, volume: 0.15 },
      { from: 392, at: 0.18, length: 0.24, volume: 0.13 },
    ],
  },
  message: {
    notes: [
      { from: 523, length: 0.18, volume: 0.11 },
      { from: 784, at: 0.1, length: 0.3, volume: 0.07 },
    ],
  },
} satisfies Record<string, { notes: Note[]; knock?: Knock }>

export type SoundName = keyof typeof sounds

const listeners = new Set<() => void>()
let enabled = localStorage.getItem(STORAGE_KEY) !== '0'
let lastPlayed: { name?: SoundName; at: number } = { at: 0 }

// Browsers block audio until the user has touched the page.
const canPlay = () => enabled && navigator.userActivation?.hasBeenActive && 'AudioContext' in window

/** A slider passing one step. The pitch rises with `position`, from 0 to 1. */
export function playSlide(position: number) {
  if (!canPlay()) return
  playNote({ from: 262 * (1 + position), to: 256 * (1 + position), length: 0.06, volume: 0.09 })
}

export function playSound(name: SoundName) {
  if (!canPlay()) return
  const now = performance.now()
  if (lastPlayed.name === name && now - lastPlayed.at < MIN_GAP_MS) return
  lastPlayed = { name, at: now }

  const sound: { notes: Note[]; knock?: Knock } = sounds[name]
  sound.notes.forEach(playNote)
  if (sound.knock) playKnock(sound.knock)
}

export function setSoundEnabled(next: boolean) {
  enabled = next
  localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
  listeners.forEach((notify) => notify())
  playSound('on')
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(subscribe, () => enabled)
}
