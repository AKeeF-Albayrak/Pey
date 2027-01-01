import type { AuctionDetail, AuctionListItem, AuctionStatus } from '../features/auctions/api/types'
import type { AuctionBids, MyBid, MyPosition } from '../features/bidding/api/types'
import type { Notification } from '../features/notifications/api/useNotifications'
import type { Payment } from '../features/payments/api/types'
import type { SearchFilters } from '../features/search/searchFilters'
import type { PagedResponse } from '../shared/api/types'

// TEMPORARY. Invented data for the pages whose API doesn't exist yet: search, bids, payments and
// notifications. Only the hooks in the "api" folders import this file. When an endpoint is ready, its
// hook calls the API instead and the page doesn't change; when all are ready, delete this folder.

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const loadedAt = Date.now() // Times are relative to this, so the countdowns always have something to count.
const inHours = (hours: number) => new Date(loadedAt + hours * HOUR).toISOString()

// The real ids from CategoryConfiguration.cs, so the category filter works on this data too.
const categoryIds = {
  Elektronik: 'af32b3ea-6673-49d4-b372-12d3d60c5c4d',
  Moda: '81c2ac82-a9f2-4447-97f9-e7154ec739cb',
  'Ev & Yaşam': 'cce566f6-741e-4e01-bd99-8775a5e7c41e',
  Koleksiyon: 'a3bb9ea4-c83f-4916-b9a7-d7ed3e437607',
  'Spor & Outdoor': 'df55931e-4c3c-4b06-8659-b5f97911c660',
  'Kitap & Hobi': 'feb5f62d-beb5-4895-99f9-c5459104c9e0',
}

type SampleAuction = {
  id: string
  title: string
  category: keyof typeof categoryIds
  status: AuctionStatus
  price: number
  buyNow?: number
  bidCount: number
  startsIn: number // Hours from now; negative = in the past.
  endsIn: number
  myPosition?: MyPosition
  myAmount?: number
}

const auctions: SampleAuction[] = [
  // The first eight show every state of the bid panel.
  { id: 'ornek-1', title: 'Leica M6 Klasik 35mm Analog Fotoğraf Makinesi', category: 'Elektronik', status: 'Active', price: 42500, buyNow: 55000, bidCount: 18, startsIn: -70, endsIn: 0.25, myPosition: 'outbid', myAmount: 41500 },
  { id: 'ornek-2', title: 'Sony WH-1000XM5 Klasik Siyah Kablosuz Kulaklık', category: 'Elektronik', status: 'Active', price: 7850, buyNow: 9900, bidCount: 11, startsIn: -40, endsIn: 1.7 },
  { id: 'ornek-3', title: 'Seiko Presage Klasik Lacivert Kadran Otomatik Saat', category: 'Koleksiyon', status: 'Active', price: 14200, buyNow: 18500, bidCount: 9, startsIn: -60, endsIn: 5.8, myPosition: 'leading', myAmount: 14200 },
  { id: 'ornek-4', title: '1974 İlk Baskı Klasik Türk Edebiyatı Ciltli Nüsha', category: 'Kitap & Hobi', status: 'Scheduled', price: 2500, bidCount: 0, startsIn: 3.25, endsIn: 75 },
  { id: 'ornek-5', title: 'Omega Seamaster Vintage Otomatik Saat', category: 'Koleksiyon', status: 'Active', price: 36500, bidCount: 8, startsIn: -30, endsIn: 38, myPosition: 'outbid', myAmount: 34000 },
  { id: 'ornek-6', title: 'Limited Edition Retro Koşu Ayakkabısı', category: 'Moda', status: 'Active', price: 4100, buyNow: 7200, bidCount: 5, startsIn: -50, endsIn: 0.033 },
  { id: 'ornek-7', title: '1960 İlk Baskı Türk Edebiyatı Seçkisi', category: 'Kitap & Hobi', status: 'Sold', price: 1850, bidCount: 9, startsIn: -96, endsIn: -2, myPosition: 'leading', myAmount: 1850 },
  { id: 'ornek-8', title: 'El Dokuma Yün Anadolu Kilimi', category: 'Ev & Yaşam', status: 'Sold', price: 6200, bidCount: 12, startsIn: -120, endsIn: -20, myPosition: 'outbid', myAmount: 5900 },
  { id: 'ornek-9', title: '70’ler Anadolu Rock Plak Seti', category: 'Koleksiyon', status: 'Active', price: 3200, bidCount: 6, startsIn: -20, endsIn: 50 },
  { id: 'ornek-10', title: 'Dört Mevsim İki Kişilik Kamp Çadırı', category: 'Spor & Outdoor', status: 'Active', price: 5400, buyNow: 8000, bidCount: 3, startsIn: -12, endsIn: 60 },
  { id: 'ornek-11', title: 'El Yapımı Kahverengi Deri Ceket', category: 'Moda', status: 'Scheduled', price: 2900, bidCount: 0, startsIn: 20, endsIn: 120 },
  { id: 'ornek-12', title: 'Karbon Kadro Yol Bisikleti', category: 'Spor & Outdoor', status: 'Active', price: 48000, buyNow: 62000, bidCount: 14, startsIn: -44, endsIn: 27 },
  { id: 'ornek-13', title: 'Mekanik Klavye, Türkçe Q Dizilim', category: 'Elektronik', status: 'Ended', price: 2100, bidCount: 0, startsIn: -90, endsIn: -5 },
  { id: 'ornek-14', title: 'Sırlı Seramik Vazo', category: 'Ev & Yaşam', status: 'Scheduled', price: 750, bidCount: 0, startsIn: 9, endsIn: 80 },
]

const watchedIds = new Set<string>()

const minIncrementOf = (auction: SampleAuction) => (auction.price >= 10_000 ? 1000 : 100)

function find(id: string) {
  const auction = auctions.find((a) => a.id === id)

  if (!auction) {
    throw new Error(`No sample auction ${id}`)
  }

  return auction
}

function toListItem(auction: SampleAuction): AuctionListItem {
  return {
    id: auction.id,
    title: auction.title,
    categoryName: auction.category,
    currentPrice: auction.price,
    buyNowPrice: auction.buyNow ?? null,
    bidCount: auction.bidCount,
    status: auction.status,
    startsAt: inHours(auction.startsIn),
    endsAt: inHours(auction.endsIn),
    imageUrl: null,
  }
}

// Real ids are Guids, so the two can't be confused.
export const isSampleId = (id: string) => id.startsWith('ornek-')

export function getSampleAuction(id: string): AuctionDetail {
  const auction = find(id)
  const minIncrement = minIncrementOf(auction)

  return {
    ...toListItem(auction),
    images: [],
    description:
      'Bu, sayfaların nasıl göründüğünü göstermek için hazırlanmış örnek bir ilandır. Temiz kullanılmış, orijinal kutusu ve aksesuarlarıyla birlikte teslim edilir.',
    categoryId: categoryIds[auction.category],
    sellerId: 'ornek-satici',
    startingPrice: auction.price - auction.bidCount * minIncrement,
    minIncrement,
    createdAt: inHours(auction.startsIn - 24),
    isWatching: watchedIds.has(id),
  }
}

export function watchSampleAuction(id: string, shouldWatch: boolean) {
  if (shouldWatch) {
    watchedIds.add(id)
  } else {
    watchedIds.delete(id)
  }
}

export function getSampleBids(auctionId: string): AuctionBids {
  const auction = find(auctionId)
  const bidders = ['a***f', 'm***k', 'e***n', 'k***r']
  const minutesAgo = [0, 2, 11, 28]
  const newest = Math.min(loadedAt, loadedAt + auction.endsIn * HOUR)

  return {
    myPosition: auction.myPosition ?? 'none',
    bids: bidders.slice(0, auction.bidCount).map((bidderName, index) => ({
      id: `${auctionId}-${index}`,
      bidderName,
      amount: auction.price - index * minIncrementOf(auction),
      placedAt: new Date(newest - minutesAgo[index] * MINUTE).toISOString(),
    })),
  }
}

export function getSampleMyBids(): MyBid[] {
  return auctions
    .filter((auction) => auction.myAmount !== undefined)
    .map((auction) => ({ auction: toListItem(auction), myAmount: auction.myAmount!, position: auction.myPosition! }))
}

export function searchSampleAuctions(filters: SearchFilters): PagedResponse<AuctionListItem> {
  const pageSize = 6
  const lower = (text: string) => text.toLocaleLowerCase('tr') // "İ" becomes "i" only in Turkish.

  const matches = auctions
    .filter(
      (auction) =>
        lower(auction.title).includes(lower(filters.q)) &&
        (!filters.categoryId || categoryIds[auction.category] === filters.categoryId) &&
        (!filters.status || auction.status === filters.status) &&
        auction.price >= (filters.minPrice ?? 0) &&
        auction.price <= (filters.maxPrice ?? Infinity),
    )
    .sort((a, b) => {
      switch (filters.sort) {
        case 'priceAsc':
          return a.price - b.price
        case 'priceDesc':
          return b.price - a.price
        case 'ending':
          // Finished auctions last; the others by how soon they end.
          return Number(a.endsIn < 0) - Number(b.endsIn < 0) || a.endsIn - b.endsIn
      }
    })

  const totalPages = Math.ceil(matches.length / pageSize)

  return {
    items: matches.slice((filters.page - 1) * pageSize, filters.page * pageSize).map(toListItem),
    page: filters.page,
    pageSize,
    totalCount: matches.length,
    totalPages,
    hasNextPage: filters.page < totalPages,
  }
}

export const samplePayments: Payment[] = [
  { id: 'ornek-1', title: '1960 İlk Baskı Türk Edebiyatı Seçkisi', imageUrl: null, amount: 1850, status: 'Pending', createdAt: inHours(-2), dueAt: inHours(46) },
  { id: 'ornek-2', title: 'Leica M6 TTL 35mm Film Fotoğraf Makinesi', imageUrl: null, amount: 48500, status: 'Paid', createdAt: inHours(-90), dueAt: inHours(-42) },
  { id: 'ornek-3', title: 'Sony WH-1000XM5 Kablosuz Kulaklık', imageUrl: null, amount: 8400, status: 'Failed', createdAt: inHours(-230), dueAt: inHours(-182) },
  { id: 'ornek-4', title: 'Limited Edition Retro Koşu Ayakkabısı', imageUrl: null, amount: 4100, status: 'Expired', createdAt: inHours(-400), dueAt: inHours(-352) },
  { id: 'ornek-5', title: 'El Dokuma Yün Anadolu Kilimi', imageUrl: null, amount: 6750, status: 'Refunded', createdAt: inHours(-660), dueAt: inHours(-612) },
]

export const sampleNotifications: Notification[] = [
  { id: '1', text: 'Leica M6 ilanında teklifin geçildi.', link: '/auctions/ornek-1', createdAt: inHours(-0.05) },
  { id: '2', text: '1960 İlk Baskı Türk Edebiyatı Seçkisi senin oldu. Ödemeni tamamla.', link: '/me/payments', createdAt: inHours(-2) },
  { id: '3', text: 'Omega Seamaster ilanında teklifin geçildi.', link: '/auctions/ornek-5', createdAt: inHours(-7) },
]
