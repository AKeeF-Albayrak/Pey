import type { AuctionListItem } from '../../auctions/api/types'

export type Bid = {
  id: string
  bidderName: string // Masked by the API ("a***f"), so the real name never reaches the browser.
  amount: number
  placedAt: string
}

// Where the logged-in user stands: never bid, has the highest bid, or someone bid more.
export type MyPosition = 'none' | 'leading' | 'outbid'

export type AuctionBids = {
  bids: Bid[] // Newest first.
  myPosition: MyPosition
}

export type MyBid = {
  auction: AuctionListItem
  myAmount: number
  position: MyPosition
}
