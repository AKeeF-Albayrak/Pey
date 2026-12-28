import { api } from '../../../shared/api/client'
import type { CreateAuctionValues } from '../schemas'
import { refreshAuctions } from './refreshAuctions'

export async function updateAuction(id: string, values: CreateAuctionValues) {
  await api.put(`/auctions/${id}`, values)
  await refreshAuctions()
}
