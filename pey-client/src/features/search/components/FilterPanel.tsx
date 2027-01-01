import type { ReactNode } from 'react'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { useCategories } from '../../auctions/api/useCategories'
import { searchStatuses } from '../searchFilters'
import type { SearchFilters } from '../searchFilters'

type FilterPanelProps = {
  filters: SearchFilters
  onApply: (values: Record<string, string>) => void
  onReset: () => void
}

// The inputs keep their own values until "Filtreleri uygula"; only then the page hears about them.
export function FilterPanel({ filters, onApply, onReset }: FilterPanelProps) {
  const { data: categories = [] } = useCategories()

  function apply(data: FormData) {
    onApply({
      categoryId: String(data.get('categoryId') ?? ''),
      minPrice: String(data.get('minPrice')),
      maxPrice: String(data.get('maxPrice')),
      status: String(data.get('status') ?? ''),
    })
  }

  return (
    <form action={apply} className="rounded-xl border border-line bg-panel p-5">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h2 className="text-lg font-semibold">Filtreler</h2>
        <button type="button" onClick={onReset} className="cursor-pointer text-sm font-medium text-accent hover:underline">
          Sıfırla
        </button>
      </div>

      <Group title="Kategori">
        {categories.map((category) => (
          <Radio
            key={category.id}
            name="categoryId"
            value={category.id}
            label={category.name}
            isChecked={category.id === filters.categoryId}
          />
        ))}
      </Group>

      <Group title="Fiyat aralığı (₺)">
        <div className="grid grid-cols-2 gap-3">
          <PriceInput name="minPrice" label="En düşük" value={filters.minPrice} />
          <PriceInput name="maxPrice" label="En yüksek" value={filters.maxPrice} />
        </div>
      </Group>

      <Group title="Durum">
        {searchStatuses.map(({ value, label }) => (
          <Radio key={value} name="status" value={value} label={label} isChecked={value === filters.status} />
        ))}
      </Group>

      <button type="submit" className={`mt-5 w-full ${buttonStyles.primary}`}>
        Filtreleri uygula
      </button>
    </form>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2 font-semibold">{title}</legend>
      {children}
    </fieldset>
  )
}

// Radios with the same name belong together: choosing one clears the others.
function Radio({ name, value, label, isChecked }: { name: string; value: string; label: string; isChecked: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1">
      <input type="radio" name={name} value={value} defaultChecked={isChecked} className="size-4 accent-accent scheme-dark" />
      {label}
    </label>
  )
}

function PriceInput({ name, label, value }: { name: string; label: string; value: number | undefined }) {
  return (
    <label className="text-sm text-slate-400">
      {label}
      <input
        name={name}
        inputMode="decimal"
        defaultValue={value}
        className="mt-1 w-full rounded-lg border border-line bg-page px-3 py-2 text-base text-slate-100 outline-none focus:border-accent"
      />
    </label>
  )
}
