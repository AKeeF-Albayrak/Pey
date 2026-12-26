type PaginationProps = {
  page: number
  totalPages: number
  hasNextPage: boolean
  onPageChange: (page: number) => void
}

// Knows nothing about auctions or the URL, so every paged list can use it.
export function Pagination({ page, totalPages, hasNextPage, onPageChange }: PaginationProps) {
  const buttonClass =
    'cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium ' +
    'hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-slate-800'

  return (
    <nav aria-label="Sayfalar" className="mt-6 flex items-center justify-between border-t border-slate-800 pt-6">
      <button type="button" className={buttonClass} disabled={page === 1} onClick={() => onPageChange(page - 1)}>
        ‹ Önceki
      </button>
      <span className="text-sm text-slate-400">
        Sayfa {page} / {totalPages}
      </span>
      <button type="button" className={buttonClass} disabled={!hasNextPage} onClick={() => onPageChange(page + 1)}>
        Sonraki ›
      </button>
    </nav>
  )
}
