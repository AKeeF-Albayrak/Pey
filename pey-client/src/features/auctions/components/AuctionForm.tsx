import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import type { ReactNode } from 'react'
import { SelectField, TextAreaField, TextField } from '../../../shared/components/Field'
import { FormError } from '../../../shared/components/FormError'
import { PrimaryButton } from '../../../shared/components/PrimaryButton'
import { showServerErrors } from '../../../shared/lib/showServerErrors'
import { useCategories } from '../api/useCategories'
import { createAuctionSchema } from '../schemas'
import type { CreateAuctionInput, CreateAuctionValues } from '../schemas'

type AuctionFormProps = {
  defaultValues: CreateAuctionInput
  submitLabel: string
  onSave: (values: CreateAuctionValues) => Promise<void> // If it throws, the form shows the error.
}

// Used for creating and for editing. It knows the fields and the rules, but not where the values
// come from or what happens after saving; that is up to the page.
export function AuctionForm({ defaultValues, submitLabel, onSave }: AuctionFormProps) {
  const categories = useCategories()
  const form = useForm<CreateAuctionInput, unknown, CreateAuctionValues>({
    resolver: zodResolver(createAuctionSchema),
    // Read only once, when the form appears. Later changes don't overwrite what is being typed.
    defaultValues,
  })
  const { errors, isSubmitting } = form.formState

  // Follows one field, for the counter. Without it the form doesn't render again while typing.
  const description = useWatch({ control: form.control, name: 'description' })

  async function onSubmit(values: CreateAuctionValues) {
    try {
      await onSave(values)
    } catch (error) {
      showServerErrors(error, form)
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <Section title="Ürün">
        <TextField label="Başlık" error={errors.title?.message} {...form.register('title')} />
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
          hint={`${description.length} / 5000`}
          error={errors.description?.message}
          {...form.register('description')}
        />
      </Section>

      <Section title="Fiyat (₺)">
        {/* inputMode="decimal" opens the number keyboard on a phone. Not type="number": that one
            changes the price when the mouse wheel turns over it. */}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Başlangıç fiyatı"
            inputMode="decimal"
            error={errors.startingPrice?.message}
            {...form.register('startingPrice')}
          />
          <TextField
            label="Minimum artış"
            inputMode="decimal"
            hint="Her teklif en az bu kadar yüksek olmalı."
            error={errors.minIncrement?.message}
            {...form.register('minIncrement')}
          />
        </div>
        <TextField
          label="Hemen al fiyatı (isteğe bağlı)"
          inputMode="decimal"
          error={errors.buyNowPrice?.message}
          {...form.register('buyNowPrice')}
        />
      </Section>

      <Section title="Zaman">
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
      </Section>

      <FormError message={errors.root?.message} />
      <PrimaryButton type="submit" isBusy={isSubmitting}>
        {submitLabel}
      </PrimaryButton>
    </form>
  )
}

// fieldset + legend: the group's name is read out together with its fields.
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 space-y-4 rounded-xl border border-slate-700 bg-slate-800 p-6">
      <legend className="float-left mb-4 w-full text-lg font-semibold">{title}</legend>
      <div className="clear-both space-y-4">{children}</div>
    </fieldset>
  )
}
