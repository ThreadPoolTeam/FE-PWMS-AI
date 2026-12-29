import largeUrl from '@/features/landing/images/container/large.bin?url'
import smallUrl from '@/features/landing/images/container/small.bin?url'
import { NARROW } from '@/features/landing/motion/dom'
import { readFramePack } from './frame-pack'

/** How many pictures each file holds. */
const LARGE = { url: largeUrl, count: 63 }
const SMALL = { url: smallUrl, count: 32 }

/** Every fourth picture stays decoded, so fast scrolling always has one close enough. */
const KEEP_EVERY = 4
const KEEP_AROUND = 4

interface Frame {
  blob?: Blob
  bitmap?: ImageBitmap
  decoding?: boolean
}

/**
 * Pictures of the container at each angle. Files stay compressed in memory and only the ones near
 * the current angle are decoded, because all of them together would take over 200 MB.
 */
export function createContainerFrames(onChange: () => void) {
  const { url, count } = window.innerWidth <= NARROW ? SMALL : LARGE
  const frames: Frame[] = Array.from({ length: count }, () => ({}))
  let focused = 0
  let running = false

  const wanted = (index: number) =>
    index % KEEP_EVERY === 0 || Math.abs(index - focused) <= KEEP_AROUND

  const decode = async (frame: Frame, index: number) => {
    if (!frame.blob || frame.bitmap || frame.decoding) return
    frame.decoding = true
    const bitmap = await createImageBitmap(frame.blob)
    frame.decoding = false
    if (!running || !wanted(index)) {
      bitmap.close()
      return
    }
    frame.bitmap = bitmap
    onChange()
  }

  const load = async (signal: AbortSignal) => {
    // React runs effects twice in development. Waiting a moment skips the download that it drops.
    await Promise.resolve()
    if (signal.aborted) return
    try {
      const response = await fetch(url, { signal })
      if (!response.ok || !response.body) return
      await readFramePack(response.body, (index, blob) => {
        const frame = frames[index]
        if (!frame || signal.aborted) return
        frame.blob = blob
        if (wanted(index)) void decode(frame, index)
      })
    } catch {
      // The pictures are decoration and `nearest` falls back to the ones that did arrive.
    }
  }

  return {
    last: count - 1,

    start() {
      if (typeof createImageBitmap === 'undefined') return () => {}
      const controller = new AbortController()
      running = true
      void load(controller.signal)

      return () => {
        running = false
        controller.abort()
        for (const frame of frames) {
          frame.bitmap?.close()
          frame.bitmap = undefined
          frame.blob = undefined
        }
      }
    },

    /** The decoded picture closest to `index`. Also prepares the ones around it. */
    nearest(index: number) {
      if (index !== focused) {
        focused = index
        frames.forEach((frame, i) => {
          if (wanted(i)) {
            void decode(frame, i)
          } else if (frame.bitmap) {
            frame.bitmap.close()
            frame.bitmap = undefined
          }
        })
      }
      for (let distance = 0; distance < frames.length; distance++) {
        const bitmap = frames[index - distance]?.bitmap ?? frames[index + distance]?.bitmap
        if (bitmap) return bitmap
      }
      return undefined
    },
  }
}

export type ContainerFrames = ReturnType<typeof createContainerFrames>
