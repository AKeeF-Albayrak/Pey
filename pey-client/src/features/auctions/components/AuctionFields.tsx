import { useWatch } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { SelectField, TextAreaField, TextField } from '../../../shared/components/Field'
import { useCategories } from '../api/useCategories'
import type { CreateAuctionInput, CreateAuctionValues } from '../schemas'

// The form object is made by the page and passed in, so the same fields can stand on one page
// (editing) or be spread over several steps (creating).
export type AuctionFormProps = { form: UseFormReturn<CreateAuctionInput, unknown, CreateAuctionValues> }

export function ProductFields({ form }: AuctionFormProps) {
  const categories = useCategories()
  const { errors } = form.formState
  // Follows two fields, for the counters. Without it nothing renders again while typing.
  const [title, description] = useWatch({ control: form.control, name: ['title', 'description'] })

  return (
    <div className="space-y-4">
      <TextField
        label="İlan başlığı"
        counter={`${title.length} / 200`}
        error={errors.title?.message}
        {...form.register('title')}
      />
      <SelectField
        label="Kategori"
        error={categories.isError ? 'Kategoriler yüklenemedi. Sayfayı yenile.' : errors.categoryId?.message}
        {...form.register('categoryId')}
      >
        <option value="">Seç...</option>
        {categories.data?.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </SelectField>
      <TextAreaField
        label="Açıklama"
        rows={6}
        counter={`${description.length} / 5000`}
        error={errors.description?.message}
        {...form.register('description')}
      />
    </div>
  )
}

export function PriceAndTimeFields({ form }: AuctionFormProps) {
  const { errors } = form.formState

  return (
    <div className="space-y-4">
      {/* inputMode="decimal" opens the number keyboard on a phone. Not type="number": that one
          changes the price when the mouse wheel turns over it. */}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Başlangıç fiyatı (₺)"
          inputMode="decimal"
          error={errors.startingPrice?.message}
          {...form.register('startingPrice')}
        />
        <TextField
          label="Minimum artış (₺)"
          inputMode="decimal"
          hint="Her teklif en az bu kadar yüksek olmalı."
          error={errors.minIncrement?.message}
          {...form.register('minIncrement')}
        />
      </div>
      <TextField
        label="Hemen al fiyatı (₺, isteğe bağlı)"
        inputMode="decimal"
        error={errors.buyNowPrice?.message}
        {...form.register('buyNowPrice')}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Başlangıç"
          type="datetime-local"
          error={errors.startsAt?.message}
          {...form.register('startsAt')}
        />
        <TextField
          label="Bitiş"
          type="datetime-local"
          hint="Süre 1 saat ile 30 gün arasında olmalı."
          error={errors.endsAt?.message}
          {...form.register('endsAt')}
        />
      </div>
    </div>
  )
}
