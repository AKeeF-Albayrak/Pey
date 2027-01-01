import { Thumbnail } from '../../../shared/components/Thumbnail'
import { formatDateTime, formatPrice } from '../../../shared/lib/format'
import { useCategories } from '../api/useCategories'
import { createAuctionSchema } from '../schemas'
import type { AuctionFormProps } from './AuctionFields'

// The last step: everything once more, the way a buyer will read it.
export function AuctionPreview({ form, coverUrl }: AuctionFormProps & { coverUrl: string | null }) {
  const { data: categories = [] } = useCategories()
  // The inputs hold text; the schema turns it into numbers and dates, which can be formatted.
  const result = createAuctionSchema.safeParse(form.getValues())

  // Only if the start time passed while the seller was typing. Saving shows the message too.
  if (!result.success) {
    return <p className="text-warning">{result.error.issues[0].message} Önceki adıma dönüp düzelt.</p>
  }

  const auction = result.data
  const rows = [
    ['Başlangıç fiyatı', formatPrice(auction.startingPrice)],
    ['Minimum artış', formatPrice(auction.minIncrement)],
    ['Hemen al fiyatı', auction.buyNowPrice === null ? 'Yok' : formatPrice(auction.buyNowPrice)],
    ['Başlangıç', formatDateTime(auction.startsAt.toISOString())],
    ['Bitiş', formatDateTime(auction.endsAt.toISOString())],
  ]

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <div className="relative aspect-4/3 overflow-hidden rounded-xl border border-line">
        <Thumbnail url={coverUrl} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-slate-400">
          {categories.find((category) => category.id === auction.categoryId)?.name}
        </p>
        <h3 className="mb-3 text-xl font-bold wrap-break-word">{auction.title}</h3>
        <dl className="space-y-2 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-slate-400">{label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="whitespace-pre-line text-slate-300 wrap-break-word sm:col-span-2">{auction.description}</p>
    </div>
  )
}
