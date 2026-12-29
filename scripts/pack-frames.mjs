// Joins a folder of pictures into the single file that `frame-pack.ts` reads:
//   node scripts/pack-frames.mjs <folder> <output.bin>
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [folder, output] = process.argv.slice(2)
if (!folder || !output) throw new Error('Usage: pack-frames.mjs <folder> <output.bin>')

const files = readdirSync(folder)
  .sort()
  .map((name) => readFileSync(join(folder, name)))

// Coarse steps first, so turning works long before the last picture arrives.
const order = new Set(
  [8, 4, 2, 1].flatMap((step) => [...files.keys()].filter((i) => i % step === 0)),
)

const header = Buffer.alloc(4 + order.size * 8)
header.writeUInt32LE(order.size, 0)
;[...order].forEach((index, position) => {
  header.writeUInt32LE(index, 4 + position * 8)
  header.writeUInt32LE(files[index].length, 8 + position * 8)
})
writeFileSync(output, Buffer.concat([header, ...[...order].map((index) => files[index])]))
