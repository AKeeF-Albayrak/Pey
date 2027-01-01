import { shrinkImage } from '../../shared/lib/shrinkImage'

// Thrown for problems we find ourselves, so the page can show the text as it is.
export class ImageError extends Error {}

export function prepareImage(file: File) {
  return shrinkImage(file).catch((): never => {
    throw new ImageError(`"${file.name}" bir fotoğraf olarak açılamadı.`)
  })
}
