import { NARROW } from './dom'

const sorted = (files: Record<string, string>) =>
  Object.keys(files)
    .sort()
    .map((path) => files[path] ?? '')

const LARGE = sorted(
  import.meta.glob<string>('../images/container/large/*.avif', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
)
const SMALL = sorted(
  import.meta.glob<string>('../images/container/small/*.avif', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
)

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
  const urls = window.innerWidth <= NARROW ? SMALL : LARGE
  const frames: Frame[] = urls.map(() => ({}))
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

  const load = async (index: number, signal: AbortSignal) => {
    const frame = frames[index]
    const url = urls[index]
    if (!frame || !url) return
    try {
      const response = await fetch(url, { signal })
      if (!response.ok) return
      frame.blob = await response.blob()
      if (wanted(index)) await decode(frame, index)
    } catch {
      // The picture is decoration and `nearest` falls back to its neighbor.
    }
  }

  const loadAll = async (signal: AbortSignal) => {
    await load(0, signal)
    // Coarse steps first, so turning works long before the last file arrives.
    for (const step of [8, 4, 2, 1]) {
      const batch = urls.map((_, index) => index)
      await Promise.all(
        batch
          .filter((index) => index % step === 0 && !frames[index]?.blob)
          .map((index) => load(index, signal)),
      )
    }
  }

  return {
    last: urls.length - 1,

    start() {
      if (typeof createImageBitmap === 'undefined') return () => {}
      const controller = new AbortController()
      running = true
      void loadAll(controller.signal)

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
