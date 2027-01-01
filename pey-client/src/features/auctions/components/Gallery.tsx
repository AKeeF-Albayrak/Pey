import { useState } from 'react'
import { Thumbnail } from '../../../shared/components/Thumbnail'
import type { AuctionDetail } from '../api/types'
import { StatusBadge } from './StatusBadge'

export function Gallery({ auction }: { auction: AuctionDetail }) {
  const { images, title, status } = auction
  const [selectedId, setSelectedId] = useState<string>()
  // Falls back to the first photo: nothing chosen yet, or the chosen one was deleted.
  const index = Math.max(
    images.findIndex((image) => image.id === selectedId),
    0,
  )

  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden rounded-xl border border-line bg-panel">
        {images.length > 0 ? (
          // contain and not cover: here the buyer wants to see the whole photo, nothing cut off.
          <img src={images[index].url} alt={title} className="absolute inset-0 size-full object-contain" />
        ) : (
          <Thumbnail url={null} />
        )}
        <div className="absolute top-4 left-4 flex">
          <StatusBadge status={status} />
        </div>
        {images.length > 1 && (
          <span className="absolute right-4 bottom-4 rounded-lg bg-page/80 px-2.5 py-1 text-sm font-semibold tabular-nums">
            {index + 1} / {images.length}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {images.map((image, i) => (
            <button
              key={image.id}
              type="button"
              aria-label={`${i + 1}. fotoğraf`}
              aria-pressed={i === index}
              onClick={() => setSelectedId(image.id)}
              className="relative aspect-4/3 cursor-pointer overflow-hidden rounded-lg border-2 border-line aria-pressed:border-accent"
            >
              <Thumbnail url={image.url} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
