import { useCategories } from '../api/useCategories'

type CategoryFilterProps = {
  selectedId: string | undefined // undefined = "Tümü"
  onSelect: (categoryId: string | undefined) => void
}

// The selected category is not kept here: the page reads it from the URL and passes it down.
export function CategoryFilter({ selectedId, onSelect }: CategoryFilterProps) {
  // While the categories load (or if they fail) only "Tümü" is shown; the list still works.
  const { data: categories = [] } = useCategories()

  const options = [{ id: undefined, name: 'Tümü' }, ...categories]

  return (
    // On a phone the buttons stay on one line and scroll sideways.
    <div className="flex gap-2 overflow-x-auto pb-2">
      {options.map((option) => {
        const isSelected = option.id === selectedId

        return (
          <button
            key={option.id ?? 'all'}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(option.id)}
            className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium ${
              isSelected ? 'bg-cyan-400 text-slate-900' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            {option.name}
          </button>
        )
      })}
    </div>
  )
}
