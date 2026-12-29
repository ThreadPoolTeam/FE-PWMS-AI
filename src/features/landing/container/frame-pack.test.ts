import { expect, it } from 'vitest'
import { readFramePack } from './frame-pack'

/** Two pictures, the second one stored first. */
function pack() {
  const header = new Uint32Array([2, 1, 3, 0, 2])
  return new Uint8Array([...new Uint8Array(header.buffer), 11, 12, 13, 21, 22])
}

const streamOf = (bytes: Uint8Array<ArrayBuffer>, chunk: number) =>
  new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(controller) {
      for (let i = 0; i < bytes.length; i += chunk) controller.enqueue(bytes.slice(i, i + chunk))
      controller.close()
    },
  })

it.each([1, 7, 100])('reads every picture from chunks of %i bytes', async (chunk) => {
  const sizes: [number, number][] = []
  await readFramePack(streamOf(pack(), chunk), (index, picture) => {
    sizes.push([index, picture.size])
  })

  expect(sizes).toEqual([
    [1, 3],
    [0, 2],
  ])
})

it('keeps the pictures that arrived before the download broke', async () => {
  const seen: number[] = []
  const reading = readFramePack(streamOf(pack().slice(0, 24), 5), (index) => seen.push(index))

  await expect(reading).rejects.toThrow('ended too early')
  expect(seen).toEqual([1])
})
