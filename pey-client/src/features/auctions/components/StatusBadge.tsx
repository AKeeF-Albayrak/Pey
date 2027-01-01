import { Badge } from '../../../shared/components/Badge'
import type { BadgeTone } from '../../../shared/components/Badge'
import type { AuctionStatus } from '../api/types'
import { statusLabels } from '../auctionStatus'

const tones: Record<AuctionStatus, BadgeTone> = {
  Draft: 'neutral',
  Scheduled: 'info',
  Active: 'success',
  Ended: 'neutral',
  Sold: 'success',
  Unsold: 'neutral',
  Cancelled: 'danger',
}

export function StatusBadge({ status }: { status: AuctionStatus }) {
  return <Badge tone={tones[status]}>{statusLabels[status]}</Badge>
}
