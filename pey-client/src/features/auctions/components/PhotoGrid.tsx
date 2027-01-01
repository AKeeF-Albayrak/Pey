import { Plus } from 'lucide-react'
import type { ChangeEvent } from 'react'
import { Badge } from '../../../shared/components/Badge'

export const MAX_IMAGES = 8 // Same limit as Auction.cs in the API.

type PhotoGridProps = {
  photos: { id: string; url: string }[]
  isBusy: boolean
  busyText?: string
  onAdd: (files: File[]) => void
  onRemove: (id: string) => void
}

// Shows photos, the first one marked as the cover, and a box that adds more. It doesn't know whether
// they are already on the server (photo page) or still only in the browser (new auction).
export function PhotoGrid({ photos, isBusy, busyText, onAdd, onRemove }: PhotoGridProps) {
  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    // Empty the input, otherwise choosing the same file again would not count as a change.
    event.target.value = ''

    if (files.length > 0) {
      onAdd(files)
    }
  }

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {photos.map((photo, index) => (
        <li key={photo.id} className="relative overflow-hidden rounded-xl border border-line bg-page">
          <img src={photo.url} alt={`${index + 1}. fotoğraf`} className="aspect-square w-full object-cover" />
          {index === 0 && (
            <span className="absolute top-2 left-2">
              <Badge tone="info">Kapak</Badge>
            </span>
          )}
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onRemove(photo.id)}
            aria-label={`${index + 1}. fotoğrafı sil`}
            className="w-full cursor-pointer py-2 text-sm font-medium text-red-300 hover:bg-danger-soft disabled:cursor-default disabled:opacity-50"
          >
            Sil
          </button>
        </li>
      ))}

      {photos.length < MAX_IMAGES && (
        <li>
          {/* The real file input can't be styled, so it is hidden inside its label: clicking the
              label opens it. sr-only and not "hidden", so the keyboard can still reach it. */}
          <label
            className={`flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line p-4 text-center font-medium focus-within:border-accent ${
              isBusy ? 'opacity-50' : 'cursor-pointer hover:border-accent'
            }`}
          >
            {isBusy ? (
              (busyText ?? 'Bekle...')
            ) : (
              <>
                <Plus className="size-6 text-accent" />
                Fotoğraf ekle
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={isBusy}
              onChange={handleFiles}
              className="sr-only"
            />
          </label>
        </li>
      )}
    </ul>
  )
}
