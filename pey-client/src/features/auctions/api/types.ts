// Mirrors CategoryResponse in the API. TypeScript can't check this against the C# record,
// so when that record changes, this type has to be changed by hand.
export type Category = {
  id: string // A Guid in C#; JSON has no Guid type, so it arrives as text.
  name: string
  slug: string
}

// The API sends enums as text, so a union of strings is enough. The names are case-sensitive.
export type AuctionStatus =
  | 'Draft'
  | 'Scheduled'
  | 'Active'
  | 'Ended'
  | 'Sold'
  | 'Unsold'
  | 'Cancelled'

// Mirrors AuctionListItem in the API.
export type AuctionListItem = {
  id: string
  title: string
  categoryName: string
  currentPrice: number
  buyNowPrice: number | null
  bidCount: number
  status: AuctionStatus
  startsAt: string // JSON has no date type either: ISO text in UTC.
  endsAt: string
}

// Mirrors GetAuctionQueryResponse: the list item plus everything only the detail page needs.
export type AuctionDetail = AuctionListItem & {
  description: string
  categoryId: string
  sellerId: string
  startingPrice: number
  minIncrement: number
  createdAt: string
  isWatching: boolean // By the logged-in user; always false for a visitor.
}
