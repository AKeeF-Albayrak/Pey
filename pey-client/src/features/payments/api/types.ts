// Pending: waiting for the buyer. Expired: not paid within 48 hours.
export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Expired' | 'Refunded'

export type Payment = {
  id: string
  title: string // Of the auction that was won.
  imageUrl: string | null
  amount: number
  status: PaymentStatus
  createdAt: string
  dueAt: string
}
