import { Link, useLocation } from 'react-router'
import { getProblem } from '../../../shared/api/errors'
import { FormError } from '../../../shared/components/FormError'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import type { AuctionDetail } from '../api/types'
import { useDeleteImage, useUploadImages } from '../api/useAuctionImages'
import { EditableAuction } from '../components/EditableAuction'
import { MAX_IMAGES, PhotoGrid } from '../components/PhotoGrid'
import { ImageError } from '../prepareImage'

export function AuctionImagesPage() {
  return <EditableAuction>{(auction) => <ImageManager auction={auction} />}</EditableAuction>
}

// Every change is saved right away, so there is no "save" button, only a way to go on.
function ImageManager({ auction }: { auction: AuctionDetail }) {
  const upload = useUploadImages(auction.id)
  const remove = useDeleteImage(auction.id)
  // Set by the "create" page if the auction was saved but not all of its photos.
  const notice = (useLocation().state as { notice?: string } | null)?.notice
  const error = upload.error ?? remove.error

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Fotoğraflar</h1>
      <p className="mt-1 mb-6 text-slate-400 wrap-break-word">
        {auction.title} · {auction.images.length} / {MAX_IMAGES}. İlk fotoğraf, listede görünen kapak fotoğrafıdır.
      </p>

      <div className="space-y-5 rounded-xl border border-line bg-panel p-6">
        <PhotoGrid
          photos={auction.images}
          isBusy={upload.isPending || remove.isPending}
          busyText={upload.isPending ? `Yükleniyor... ${upload.uploadedCount} / ${upload.variables.length}` : undefined}
          // reset: an old error from the other action would be confusing now.
          onAdd={(files) => {
            remove.reset()
            upload.mutate(files)
          }}
          onRemove={(id) => {
            upload.reset()
            remove.mutate(id)
          }}
        />
        <FormError message={error ? getErrorText(error) : notice} />
        <Link to={`/auctions/${auction.id}`} className={`w-full ${buttonStyles.primary}`}>
          {auction.images.length > 0 ? 'İlana git' : 'Fotoğrafsız devam et'}
        </Link>
      </div>
    </div>
  )
}

function getErrorText(error: Error) {
  // MinIO's own errors are XML without a "detail", so they end up with the general text.
  return error instanceof ImageError
    ? error.message
    : (getProblem(error)?.detail ?? 'Fotoğraf işlemi tamamlanamadı. Lütfen tekrar dene.')
}
