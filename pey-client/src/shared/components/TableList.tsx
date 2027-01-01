import type { ReactNode } from 'react'

type TableListProps = {
  headings: string[]
  columns: string // A grid class with the widths of the columns, e.g. "lg:grid-cols-[1fr_8rem]".
  children: ReactNode
}

// A table on a wide screen, a list of boxes on a phone. Both are the same elements: every row is a
// grid that has one line from "lg" on and several below that. Each page decides its own columns.
export function TableList({ headings, columns, children }: TableListProps) {
  return (
    <div className="lg:rounded-xl lg:border lg:border-line lg:bg-panel">
      <div className={`hidden gap-4 border-b border-line px-5 py-3 text-sm text-slate-400 lg:grid ${columns}`}>
        {headings.map((heading) => (
          <span key={heading} className="last:text-right">
            {heading}
          </span>
        ))}
      </div>
      <ul className="max-lg:space-y-3 lg:divide-y lg:divide-line">{children}</ul>
    </div>
  )
}

export function TableRow({ columns, children }: { columns: string; children: ReactNode }) {
  return (
    <li
      className={`grid items-center gap-x-4 gap-y-2 px-4 py-4 max-lg:grid-cols-[minmax(0,1fr)_auto] max-lg:rounded-xl max-lg:border max-lg:border-line max-lg:bg-panel lg:px-5 lg:py-3 ${columns}`}
    >
      {children}
    </li>
  )
}
