import { buttonStyles } from '../lib/buttonStyles'

type PaginationProps = {
  page: number
  totalPages: number
  hasNextPage: boolean
  onPageChange: (page: number) => void
}

// Knows nothing about auctions or the URL, so every paged list can use it.
export function Pagination({ page, totalPages, hasNextPage, onPageChange }: PaginationProps) {
  const buttonClass = `text-sm ${buttonStyles.secondary}`

  return (
    <nav aria-label="Sayfalar" className="mt-6 flex items-center justify-between border-t border-line pt-6">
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
