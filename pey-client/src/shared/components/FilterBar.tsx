type FilterBarProps<T extends string> = {
  options: { value: T; label: string }[]
  selected: T | undefined // undefined = "Tümü"
  onSelect: (value: T | undefined) => void
}

// A row of buttons of which one is selected. The selected value is not kept here: the page reads it
// from the URL and passes it down.
// <T>: with statuses, onSelect receives an AuctionStatus and not just any text.
export function FilterBar<T extends string>({ options, selected, onSelect }: FilterBarProps<T>) {
  return (
    // On a phone the buttons stay on one line and scroll sideways.
    <div className="flex gap-2 overflow-x-auto pb-2">
      {[{ value: undefined, label: 'Tümü' }, ...options].map(({ value, label }) => {
        const isSelected = value === selected

        return (
          <button
            key={value ?? 'all'}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(value)}
            className={`shrink-0 cursor-pointer rounded-full px-4 py-2 text-sm font-medium ${
              isSelected ? 'bg-cyan-400 text-slate-900' : 'bg-slate-800 hover:bg-slate-700'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
