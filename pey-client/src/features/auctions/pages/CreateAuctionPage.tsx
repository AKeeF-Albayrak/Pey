import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { api } from '../../../shared/api/client'
import { FormError } from '../../../shared/components/FormError'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { toDateTimeInput } from '../../../shared/lib/dateInput'
import { showServerErrors } from '../../../shared/lib/showServerErrors'
import { createAuction } from '../api/createAuction'
import { refreshAuctions } from '../api/refreshAuctions'
import { uploadImage } from '../api/useAuctionImages'
import { PriceAndTimeFields, ProductFields } from '../components/AuctionFields'
import { AuctionPreview } from '../components/AuctionPreview'
import { PhotoGrid } from '../components/PhotoGrid'
import { StepBar } from '../components/StepBar'
import { useDraftPhotos } from '../hooks/useDraftPhotos'
import { createAuctionSchema } from '../schemas'
import type { CreateAuctionInput, CreateAuctionValues } from '../schemas'

const ONE_DAY = 24 * 60 * 60 * 1000
const STEP_NAMES = ['Ürün', 'Fotoğraflar', 'Fiyat ve zaman', 'Önizleme'] as const

// "fields" are checked before the next step opens.
const steps: { title: string; hint: string; fields: (keyof CreateAuctionInput)[] }[] = [
  {
    title: 'Ürün bilgileri',
    hint: 'Alıcıların ürünü kolayca bulabilmesi için net bir başlık ve kategori seç.',
    fields: ['title', 'categoryId', 'description'],
  },
  { title: 'Fotoğraflar', hint: 'En fazla 8 fotoğraf. İlk fotoğraf kapak olur.', fields: [] },
  {
    title: 'Fiyat ve zaman',
    hint: 'Açık artırma bu fiyattan başlar ve seçtiğin saatte biter.',
    fields: ['startingPrice', 'minIncrement', 'buyNowPrice', 'startsAt', 'endsAt'],
  },
  { title: 'Önizleme', hint: 'Her şey doğruysa yayınla. Taslağı yalnızca sen görürsün.', fields: [] },
]

// Nothing is saved until the last step: all steps are parts of one form in one component, so going
// back and forth loses nothing.
export function CreateAuctionPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const photos = useDraftPhotos()
  const form = useForm<CreateAuctionInput, unknown, CreateAuctionValues>({
    resolver: zodResolver(createAuctionSchema),
    defaultValues: getDefaultValues(),
    // Check a field when it is left, and from then on while typing. The default waits until the form
    // is sent, which happens only in the last step: a corrected field would stay red until then.
    mode: 'onTouched',
  })
  const { errors, isSubmitting } = form.formState
  const isLastStep = step === steps.length - 1

  function goTo(nextStep: number) {
    setStep(nextStep)
    window.scrollTo({ top: 0 })
  }

  // A message under a field of another step would stay invisible, so open that step.
  function showFirstError() {
    const stepWithError = steps.findIndex(({ fields }) => fields.some((field) => form.getFieldState(field).invalid))

    if (stepWithError >= 0) {
      goTo(stepWithError)
    }
  }

  // Runs on "Devam et", "Yayınla" and the Enter key.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (isLastStep) {
      await save(true)
    } else if (await form.trigger(steps[step].fields, { shouldFocus: true })) {
      goTo(step + 1)
    }
  }

  function save(shouldPublish: boolean) {
    return form.handleSubmit(
      async (values) => {
        let id: string

        try {
          id = await createAuction(values)
        } catch (error) {
          showServerErrors(error, form)
          showFirstError()
          return
        }

        // From here on the auction exists. Staying on this page after an error would make a second
        // one on the next try, so go to a page where the seller can finish the rest.
        await navigate(...(await finish(id, shouldPublish)))
      },
      showFirstError, // E.g. the start time passed in the meantime.
    )()
  }

  async function finish(id: string, shouldPublish: boolean): Promise<[string, { replace: true; state?: unknown }]> {
    try {
      for (const { image } of photos.photos) {
        await uploadImage(id, image)
      }
    } catch {
      const notice = 'İlan taslak olarak kaydedildi, ama bazı fotoğraflar yüklenemedi. Eksikleri buradan ekle.'
      return [`/auctions/${id}/images`, { replace: true, state: { notice } }]
    }

    try {
      if (shouldPublish) {
        await api.post(`/auctions/${id}/publish`)
      }
    } catch {
      const notice = 'İlan taslak olarak kaydedildi, ama yayınlanamadı. Lütfen tekrar dene.'
      return [`/auctions/${id}`, { replace: true, state: { notice } }]
    } finally {
      await refreshAuctions()
    }

    // replace: "back" should not return to a form that was already sent.
    return [`/auctions/${id}`, { replace: true }]
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">İlan oluştur</h1>
        <p className="mt-1 text-slate-400">Açık artırmanı adım adım hazırla, önizle ve yayınla.</p>
      </div>

      <StepBar steps={STEP_NAMES} current={step} onSelect={goTo} />

      <form noValidate onSubmit={handleSubmit} className="rounded-xl border border-line bg-panel p-6">
        <div className="mb-5 border-b border-line pb-4">
          <h2 className="text-lg font-semibold">
            {step + 1}. {steps[step].title}
          </h2>
          <p className="mt-1 text-sm text-slate-400">{steps[step].hint}</p>
        </div>

        {step === 0 && <ProductFields form={form} />}
        {step === 1 && (
          <div className="space-y-4">
            <PhotoGrid
              photos={photos.photos}
              isBusy={photos.isPreparing}
              busyText="Hazırlanıyor..."
              onAdd={photos.add}
              onRemove={photos.remove}
            />
            <FormError message={photos.error} />
          </div>
        )}
        {step === 2 && <PriceAndTimeFields form={form} />}
        {step === 3 && <AuctionPreview form={form} coverUrl={photos.photos[0]?.url ?? null} />}

        <div className="mt-6 space-y-4 border-t border-line pt-5">
          <FormError message={errors.root?.message} />
          <div className="flex flex-wrap gap-3 max-sm:flex-col-reverse">
            {step > 0 && (
              <button type="button" disabled={isSubmitting} onClick={() => goTo(step - 1)} className={buttonStyles.dark}>
                <ArrowLeft className="size-4" /> Geri
              </button>
            )}
            {isLastStep && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => save(false)}
                className={`sm:ml-auto ${buttonStyles.secondary}`}
              >
                Taslak olarak kaydet
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting || photos.isPreparing}
              className={`${isLastStep ? '' : 'sm:ml-auto'} ${buttonStyles.primary}`}
            >
              {isLastStep ? (isSubmitting ? 'Kaydediliyor...' : 'Yayınla') : 'Devam et'}
              {!isLastStep && <ArrowRight className="size-4" />}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

// A suggestion that already passes the rules: starts tomorrow, runs for a week.
function getDefaultValues(): CreateAuctionInput {
  const start = Date.now() + ONE_DAY

  return {
    title: '',
    categoryId: '',
    description: '',
    startingPrice: '',
    minIncrement: '',
    buyNowPrice: '',
    startsAt: toDateTimeInput(new Date(start)),
    endsAt: toDateTimeInput(new Date(start + 7 * ONE_DAY)),
  }
}
