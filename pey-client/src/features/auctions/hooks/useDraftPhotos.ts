import { useState } from 'react'
import { MAX_IMAGES } from '../components/PhotoGrid'
import { ImageError, prepareImage } from '../prepareImage'

type DraftPhoto = { id: string; url: string; image: Blob }

// Photos of an auction that doesn't exist yet. They wait in the browser's memory, already shrunk, and
// are uploaded once the auction has an id.
export function useDraftPhotos() {
  const [photos, setPhotos] = useState<DraftPhoto[]>([])
  const [isPreparing, setIsPreparing] = useState(false)
  const [error, setError] = useState<string>()

  async function add(files: File[]) {
    const accepted = files.slice(0, MAX_IMAGES - photos.length)
    setError(accepted.length < files.length ? `Bir ilana en fazla ${MAX_IMAGES} fotoğraf eklenebilir.` : undefined)
    setIsPreparing(true)

    try {
      for (const file of accepted) {
        const image = await prepareImage(file)
        // An object URL is an address for something in memory, so <img> can show it. It is its own
        // id too: the browser never gives out the same one twice.
        const url = URL.createObjectURL(image)
        setPhotos((current) => [...current, { id: url, url, image }])
      }
    } catch (problem) {
      setError(problem instanceof ImageError ? problem.message : 'Fotoğraf eklenemedi. Lütfen tekrar dene.')
    } finally {
      setIsPreparing(false)
    }
  }

  function remove(id: string) {
    URL.revokeObjectURL(id) // Frees the memory. What is left is freed when the page is closed.
    setPhotos((current) => current.filter((photo) => photo.id !== id))
    setError(undefined)
  }

  return { photos, isPreparing, error, add, remove }
}
