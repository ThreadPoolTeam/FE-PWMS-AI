/** Sharp enough for the largest avatar on a dense screen, and far below the 2 MB the backend takes. */
const SIDE = 512
const TYPES = ['image/png', 'image/jpeg', 'image/webp']
/** Larger files could freeze the tab while they are opened. */
const MAX_BYTES = 20 * 1024 * 1024

export const PICTURE_TYPES = TYPES.join(',')

export type PictureProblem = 'type' | 'size' | 'broken'

export class PictureError extends Error {
  readonly problem: PictureProblem

  constructor(problem: PictureProblem) {
    super(problem)
    this.name = 'PictureError'
    this.problem = problem
  }
}

/**
 * Cuts the middle square out of a photo and makes it small. Opening it here also refuses broken files,
 * and leaves out hidden details such as where the photo was taken.
 */
export async function squarePicture(file: File): Promise<Blob> {
  if (!TYPES.includes(file.type)) throw new PictureError('type')
  if (file.size > MAX_BYTES) throw new PictureError('size')
  const picture = await createImageBitmap(file).catch(() => {
    throw new PictureError('broken')
  })

  const cut = Math.min(picture.width, picture.height)
  const side = Math.min(cut, SIDE)
  const canvas = document.createElement('canvas')
  canvas.width = side
  canvas.height = side
  const context = canvas.getContext('2d')
  if (!context) throw new PictureError('broken')
  // JPEG has no transparency and would turn it black.
  context.fillStyle = 'white'
  context.fillRect(0, 0, side, side)
  context.imageSmoothingQuality = 'high'
  const left = (picture.width - cut) / 2
  const top = (picture.height - cut) / 2
  context.drawImage(picture, left, top, cut, cut, 0, 0, side, side)
  picture.close()

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new PictureError('broken'))),
      'image/jpeg',
      0.9,
    )
  })
}
