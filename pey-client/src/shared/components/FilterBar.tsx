type FilterBarProps<T extends string | undefined> = {
  options: { value: T; label: string }[] // undefined is allowed as a value, for "Tümü".
  selected: T
  onSelect: (value: T) => void
}

// A row of buttons of which one is selected. The selected value is not kept here: the page reads it
// from the URL and passes it down.
// <T>: with statuses, onSelect receives an AuctionStatus and not just any text.
export function FilterBar<T extends string | undefined>({ options, selected, onSelect }: FilterBarProps<T>) {
  return (
    // On a phone the buttons stay on one line and scroll sideways.
    <div className="flex gap-2 overflow-x-auto pb-2">
      {options.map(({ value, label }) => {
        const isSelected = value === selected

        return (
          <button
            key={value ?? 'all'}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(value)}
            className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-medium ${
              isSelected ? 'border-accent bg-accent text-page' : 'border-line bg-panel hover:bg-line'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
