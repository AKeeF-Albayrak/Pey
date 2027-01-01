import { ConfirmDialog } from '../../../shared/components/ConfirmDialog'

type CancelAuctionButtonProps = { isBusy: boolean; onConfirm: () => void }

export function CancelAuctionButton({ isBusy, onConfirm }: CancelAuctionButtonProps) {
  return (
    <ConfirmDialog
      trigger="İptal et"
      question="İlan iptal edilsin mi? Bu işlem geri alınamaz."
      confirmLabel="Evet, iptal et"
      isBusy={isBusy}
      onConfirm={onConfirm}
    />
  )
}
