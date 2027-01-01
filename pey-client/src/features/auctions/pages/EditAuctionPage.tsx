import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { FormError } from '../../../shared/components/FormError'
import { PrimaryButton } from '../../../shared/components/PrimaryButton'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { toDateTimeInput } from '../../../shared/lib/dateInput'
import { showServerErrors } from '../../../shared/lib/showServerErrors'
import type { AuctionDetail } from '../api/types'
import { updateAuction } from '../api/updateAuction'
import { useCategories } from '../api/useCategories'
import { PriceAndTimeFields, ProductFields } from '../components/AuctionFields'
import { EditableAuction } from '../components/EditableAuction'
import { createAuctionSchema } from '../schemas'
import type { CreateAuctionInput, CreateAuctionValues } from '../schemas'

export function EditAuctionPage() {
  return <EditableAuction>{(auction) => <EditForm auction={auction} />}</EditableAuction>
}

// No steps here, unlike on the "create" page: someone who edits wants to change one thing and save.
function EditForm({ auction }: { auction: AuctionDetail }) {
  const navigate = useNavigate()
  const { isPending: isLoadingCategories } = useCategories()
  const form = useForm<CreateAuctionInput, unknown, CreateAuctionValues>({
    resolver: zodResolver(createAuctionSchema),
    // Read only once, when the form appears. Later changes don't overwrite what is being typed.
    defaultValues: toFormValues(auction),
  })

  // The form also needs the categories before it appears: a <select> can't select an option that
  // isn't there yet.
  if (isLoadingCategories) {
    return <p className="text-slate-400">Yükleniyor...</p>
  }

  async function save(values: CreateAuctionValues) {
    try {
      await updateAuction(auction.id, values)
      await navigate(`/auctions/${auction.id}`, { replace: true })
    } catch (error) {
      showServerErrors(error, form)
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(save)} className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">İlanı düzenle</h1>
        <Link to={`/auctions/${auction.id}/images`} className={buttonStyles.secondary}>
          Fotoğraflar
        </Link>
      </div>

      <Section title="Ürün bilgileri">
        <ProductFields form={form} />
      </Section>
      <Section title="Fiyat ve zaman">
        <PriceAndTimeFields form={form} />
      </Section>

      <FormError message={form.formState.errors.root?.message} />
      <PrimaryButton type="submit" isBusy={form.formState.isSubmitting}>
        Kaydet
      </PrimaryButton>
    </form>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-panel p-6">
      <h2 className="mb-4 border-b border-line pb-3 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

// The opposite of what the schema does: numbers and dates back to the text the inputs hold.
function toFormValues(auction: AuctionDetail): CreateAuctionInput {
  return {
    title: auction.title,
    categoryId: auction.categoryId,
    description: auction.description,
    startingPrice: toAmountInput(auction.startingPrice),
    minIncrement: toAmountInput(auction.minIncrement),
    buyNowPrice: auction.buyNowPrice === null ? '' : toAmountInput(auction.buyNowPrice),
    startsAt: toDateTimeInput(new Date(auction.startsAt)),
    endsAt: toDateTimeInput(new Date(auction.endsAt)),
  }
}

// 1250.5 -> "1250,5". Not formatPrice: "₺1.250,50" is for reading, the form wouldn't accept it.
function toAmountInput(amount: number) {
  return String(amount).replace('.', ',')
}
