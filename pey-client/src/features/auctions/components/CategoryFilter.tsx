import { FilterBar } from '../../../shared/components/FilterBar'
import { useCategories } from '../api/useCategories'

type CategoryFilterProps = {
  selectedId: string | undefined
  onSelect: (categoryId: string | undefined) => void
}

export function CategoryFilter({ selectedId, onSelect }: CategoryFilterProps) {
  // While the categories load (or if they fail) only "Tümü" is shown; the list still works.
  const { data: categories = [] } = useCategories()

  return (
    <FilterBar
      options={[
        { value: undefined, label: 'Tümü' },
        ...categories.map((category) => ({ value: category.id, label: category.name })),
      ]}
      selected={selectedId}
      onSelect={onSelect}
    />
  )
}
