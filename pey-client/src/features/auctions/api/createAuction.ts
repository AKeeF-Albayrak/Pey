import { api } from '../../../shared/api/client'
import type { CreateAuctionValues } from '../schemas'

// Returns the new auction's id. The dates need no conversion: a Date turns into UTC text
// ("2026-12-31T15:30:00.000Z") when axios writes the JSON.
export async function createAuction(values: CreateAuctionValues) {
  const response = await api.post<{ id: string }>('/auctions', values)
  return response.data.id
}
