import { parsePage } from '../../shared/lib/parsePage'
import { statusLabels } from '../auctions/auctionStatus'

export const sortLabels = {
  ending: 'Bitişe en yakın',
  priceAsc: 'Fiyat: düşükten yükseğe',
  priceDesc: 'Fiyat: yüksekten düşüğe',
}

// The statuses a visitor can search for; drafts and cancelled auctions are nobody's business.
export const searchStatuses = (['Active', 'Scheduled', 'Ended', 'Sold'] as const).map((value) => ({
  value,
  label: statusLabels[value],
}))

export type SearchFilters = {
  q: string
  categoryId: string | undefined
  status: (typeof searchStatuses)[number]['value'] | undefined
  minPrice: number | undefined
  maxPrice: number | undefined
  sort: keyof typeof sortLabels
  page: number
}

// The whole search lives in the URL: it survives a refresh, the back button works and the link can
// be shared. But anyone can type anything there, so every value is checked and bad ones are ignored.
export function readFilters(params: URLSearchParams): SearchFilters {
  const sort = params.get('sort') ?? ''

  return {
    q: params.get('q')?.trim() ?? '',
    categoryId: params.get('categoryId') || undefined,
    status: searchStatuses.find((status) => status.value === params.get('status'))?.value,
    minPrice: parsePrice(params.get('minPrice')),
    maxPrice: parsePrice(params.get('maxPrice')),
    sort: sort in sortLabels ? (sort as keyof typeof sortLabels) : 'ending',
    page: parsePage(params.get('page')),
  }
}

function parsePrice(text: string | null) {
  const price = Number(text?.replace(',', '.'))
  return text && price >= 0 && Number.isFinite(price) ? price : undefined
}
