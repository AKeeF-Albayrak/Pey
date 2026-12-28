import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router'
import { getProblem } from '../../../shared/api/errors'
import { FormError } from '../../../shared/components/FormError'
import { LoadError } from '../../../shared/components/LoadError'
import { PrimaryButton } from '../../../shared/components/PrimaryButton'
import { TextField } from '../../../shared/components/Field'
import { showServerErrors } from '../../../shared/lib/showServerErrors'
import { useAuthStore } from '../../../stores/authStore'
import { resendConfirmation } from '../api/authApi'
import { useConfirmEmail } from '../api/useConfirmEmail'
import { AuthCard } from '../components/AuthCard'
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
      <AuthCard title="E-posta doğrulama">
        <p className="text-slate-300">Adresin doğrulanıyor...</p>
      </AuthCard>
    )
  }

  if (isSuccess) {
    return (
      <AuthCard title="E-posta adresin doğrulandı">
        <Link to={isLoggedIn ? '/' : '/login'} className="text-cyan-400 hover:underline">
          {isLoggedIn ? 'İlanlara git' : 'Giriş yap'}
        </Link>
      </AuthCard>
    )
  }

  // No answer from the API says nothing about the link, so offer another try, not a new link.
  if (error && !getProblem(error)) {
    return <LoadError text="Adresin doğrulanamadı." isRetrying={isFetching} onRetry={() => refetch()} />
  }

  // Expired, already replaced, or half-copied link.
  return (
    <AuthCard title="Bağlantı geçersiz">
      <p className="mb-6 text-slate-300">
        Bu bağlantı geçersiz veya süresi dolmuş. E-posta adresini yaz, yeni bir bağlantı gönderelim.
      </p>
      <ResendForm />
    </AuthCard>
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
        autoComplete="email"
        error={errors.email?.message}
        {...form.register('email')}
      />
      <FormError message={errors.root?.message} />
      <PrimaryButton type="submit" isBusy={isSubmitting}>Yeni bağlantı gönder</PrimaryButton>
    </form>
  )
}
