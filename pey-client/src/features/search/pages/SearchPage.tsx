import { SlidersHorizontal, X } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Message } from '../../../shared/components/Message'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { formatPrice } from '../../../shared/lib/format'
import { useCategories } from '../../auctions/api/useCategories'
import { statusLabels } from '../../auctions/auctionStatus'
import { AuctionResults } from '../../auctions/components/AuctionResults'
import { useSearch } from '../api/useSearch'
import { FilterPanel } from '../components/FilterPanel'
import { readFilters, sortLabels } from '../searchFilters'
import type { SearchFilters } from '../searchFilters'

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isPanelOpen, setIsPanelOpen] = useState(false) // Phones only; on a wide screen it is always visible.
  const { data: categories = [] } = useCategories()

  const filters = readFilters(searchParams)
  const results = useSearch(filters)
  const chips = getChips(filters, categories.find((category) => category.id === filters.categoryId)?.name)

  // Changes some values in the URL and keeps the rest. An empty value removes the filter.
  // Without a new page number it goes back to page 1: page 3 may not exist in the new results.
  function change(values: Record<string, string>) {
    const next = new URLSearchParams(searchParams)
    next.delete('page')

    for (const [name, value] of Object.entries(values)) {
      if (value) {
        next.set(name, value)
      } else {
        next.delete(name)
      }
    }

    setSearchParams(next)
    setIsPanelOpen(false)
  }

  const clearFilters = () => change({ categoryId: '', minPrice: '', maxPrice: '', status: '' })

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold wrap-break-word">
            {filters.q ? `"${filters.q}" için arama sonuçları` : 'Tüm ilanlar'}
          </h1>
          {results.data && <p className="mt-1 text-sm text-slate-400">{results.data.totalCount} ilan bulundu</p>}
        </div>

        <div className="flex gap-3 max-sm:w-full">
          <button
            type="button"
            aria-expanded={isPanelOpen}
            onClick={() => setIsPanelOpen(!isPanelOpen)}
            className={`flex-1 text-sm lg:hidden ${buttonStyles.secondary}`}
          >
            <SlidersHorizontal className="size-4" />
            Filtreler{chips.length > 0 && ` (${chips.length})`}
          </button>
          <label className="flex flex-1 items-center gap-2 text-sm text-slate-400">
            <span className="max-sm:sr-only">Sırala:</span>
            <select
              value={filters.sort}
              onChange={(event) => change({ sort: event.target.value })}
              className="w-full min-w-0 cursor-pointer rounded-lg border border-line bg-panel px-3 py-2 font-medium text-slate-100 outline-none scheme-dark focus:border-accent"
            >
              {Object.entries(sortLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-400 max-sm:hidden">Seçili filtreler:</span>
          {chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              aria-label={`${chip.label} filtresini kaldır`}
              onClick={() => change(chip.clear)}
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 font-medium hover:bg-line"
            >
              {chip.label}
              <X className="size-3.5" />
            </button>
          ))}
          <button type="button" onClick={clearFilters} className="cursor-pointer px-2 font-medium text-accent hover:underline">
            Tümünü temizle
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className={isPanelOpen ? '' : 'max-lg:hidden'}>
          {/* key: the inputs read their values only once, so a changed URL makes a new form. */}
          <FilterPanel key={searchParams.toString()} filters={filters} onApply={change} onReset={clearFilters} />
        </aside>

        <AuctionResults auctions={results} columns={2} onPageChange={(page) => change({ page: String(page) })}>
          <Message text="Aramana uyan ilan bulunamadı. Başka bir kelime dene veya filtreleri azalt.">
            {chips.length > 0 && (
              <button type="button" onClick={clearFilters} className="cursor-pointer text-accent hover:underline">
                Filtreleri temizle
              </button>
            )}
          </Message>
        </AuctionResults>
      </div>
    </>
  )
}

// One chip per active filter: what it says and which values in the URL it removes.
function getChips({ categoryId, minPrice, maxPrice, status }: SearchFilters, categoryName: string | undefined) {
  const chips: { label: string; clear: Record<string, string> }[] = []

  if (categoryId) {
    chips.push({ label: `Kategori: ${categoryName ?? '...'}`, clear: { categoryId: '' } })
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    chips.push({ label: `Fiyat: ${getPriceText(minPrice, maxPrice)}`, clear: { minPrice: '', maxPrice: '' } })
  }

  if (status) {
    chips.push({ label: `Durum: ${statusLabels[status]}`, clear: { status: '' } })
  }

  return chips
}

function getPriceText(min: number | undefined, max: number | undefined) {
  if (min !== undefined && max !== undefined) {
    return `${formatPrice(min)} – ${formatPrice(max)}`
  }

  return min !== undefined ? `en az ${formatPrice(min)}` : `en çok ${formatPrice(max!)}`
}
