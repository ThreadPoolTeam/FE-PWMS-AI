/**
 * Reads many pictures from one file while it is still downloading. One file instead of one per
 * picture saves around sixty requests. `scripts/pack-frames.mjs` writes it:
 * the count, then an index and a size for each picture, then the pictures in that order.
 */
export async function readFramePack(
  body: ReadableStream<Uint8Array<ArrayBuffer>>,
  onPicture: (index: number, picture: Blob) => void,
) {
  const reader = body.getReader()
  let received = new Uint8Array(0)

  const take = async (size: number) => {
    const chunks = [received]
    let length = received.length
    while (length < size) {
      const { done, value } = await reader.read()
      if (done) throw new Error('The picture file ended too early')
      chunks.push(value)
      length += value.length
    }
    const joined = new Uint8Array(length)
    let offset = 0
    for (const chunk of chunks) {
      joined.set(chunk, offset)
      offset += chunk.length
    }
    received = joined.slice(size)
    return joined.slice(0, size)
  }
  const numbers = (bytes: Uint8Array<ArrayBuffer>) => {
    const view = new DataView(bytes.buffer)
    return Array.from({ length: bytes.length / 4 }, (_, i) => view.getUint32(i * 4, true))
  }

  const [count = 0] = numbers(await take(4))
  const entries = numbers(await take(count * 8))
  for (let i = 0; i < entries.length; i += 2) {
    const picture = await take(entries[i + 1] ?? 0)
    onPicture(entries[i] ?? 0, new Blob([picture], { type: 'image/avif' }))
  }
}
