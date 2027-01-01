import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router'
import { getProblem } from '../../../shared/api/errors'
import { FormError } from '../../../shared/components/FormError'
import { LoadError } from '../../../shared/components/LoadError'
import { PrimaryButton } from '../../../shared/components/PrimaryButton'
import { TextField } from '../../../shared/components/Field'
import { ResultCard } from '../../../shared/components/ResultCard'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { showServerErrors } from '../../../shared/lib/showServerErrors'
import { useAuthStore } from '../../../stores/authStore'
import { resendConfirmation } from '../api/authApi'
import { useConfirmEmail } from '../api/useConfirmEmail'
import { resendSchema } from '../schemas'
import type { ResendForm } from '../schemas'

// Opened from the link in the email: /confirm-email?userId=...&token=...
export function ConfirmEmailPage() {
  const [searchParams] = useSearchParams()
  const userId = searchParams.get('userId')
  const token = searchParams.get('token')
  const isLoggedIn = useAuthStore((state) => state.session !== null)
  const { isSuccess, isLoading, error, isFetching, refetch } = useConfirmEmail(userId, token)

  if (isLoading) {
    return (
      <ResultCard icon={LoaderCircle} tone="neutral" isSpinning title="E-postan doğrulanıyor">
        <p className="text-slate-400">Bu işlem birkaç saniye sürebilir.</p>
      </ResultCard>
    )
  }

  if (isSuccess) {
    return (
      <ResultCard icon={CircleCheck} tone="success" title="E-postan doğrulandı">
        <p className="mb-5 text-slate-400">
          Hesabın artık aktif. {isLoggedIn ? 'Açık artırmalara göz atabilirsin.' : 'Devam etmek için giriş yapabilirsin.'}
        </p>
        <Link to={isLoggedIn ? '/' : '/login'} className={`w-full ${buttonStyles.primary}`}>
          {isLoggedIn ? 'İlanlara git' : 'Giriş yap'}
        </Link>
      </ResultCard>
    )
  }

  // No answer from the API says nothing about the link, so offer another try, not a new link.
  if (error && !getProblem(error)) {
    return <LoadError text="Adresin doğrulanamadı." isRetrying={isFetching} onRetry={() => refetch()} />
  }

  // Expired, already replaced, or half-copied link.
  return (
    <ResultCard icon={CircleX} tone="danger" title="Bağlantı geçersiz">
      <p className="mb-5 text-slate-400">
        Bu bağlantı geçersiz veya süresi dolmuş. E-posta adresini yaz, yeni bir bağlantı gönderelim.
      </p>
      <div className="text-left">
        <ResendForm />
      </div>
    </ResultCard>
  )
}

function ResendForm() {
  const form = useForm<ResendForm>({ resolver: zodResolver(resendSchema), defaultValues: { email: '' } })
  const { errors, isSubmitting, isSubmitSuccessful } = form.formState

  async function onSubmit(values: ResendForm) {
    try {
      await resendConfirmation(values)
    } catch (error) {
      showServerErrors(error, form)
    }
  }

  // "If ... exists": the API doesn't say whether the address has an account, so we can't either.
  if (isSubmitSuccessful) {
    return <p>Bu adresle doğrulanmamış bir hesap varsa yeni bağlantıyı gönderdik. Gelen kutunu kontrol et.</p>
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <TextField
        label="E-posta"
        type="email"
        placeholder="ornek@eposta.com"
        autoComplete="email"
        error={errors.email?.message}
        {...form.register('email')}
      />
      <FormError message={errors.root?.message} />
      <PrimaryButton type="submit" isBusy={isSubmitting}>Yeni bağlantı gönder</PrimaryButton>
    </form>
  )
}
