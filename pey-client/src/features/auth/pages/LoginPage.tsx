import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { FormError } from '../../../shared/components/FormError'
import { PrimaryButton } from '../../../shared/components/PrimaryButton'
import { PasswordField, TextField } from '../../../shared/components/Field'
import { showServerErrors } from '../../../shared/lib/showServerErrors'
import { login } from '../api/authApi'
import { AuthCard } from '../components/AuthCard'
import { loginSchema } from '../schemas'
import type { LoginForm } from '../schemas'

export function LoginPage() {
  const location = useLocation()
  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })
  const { errors, isSubmitting } = form.formState

  // Runs only if the schema finds no error.
  async function onSubmit(values: LoginForm) {
    try {
      await login(values) // On success GuestOnly redirects; nothing else to do here.
    } catch (error) {
      showServerErrors(error, form)
    }
  }

  return (
    <AuthCard title="Giriş yap" subtitle="Açık artırmalara teklif vermek için hesabına gir.">
      {/* noValidate turns off the browser's own messages, so only ours are shown. */}
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* autoComplete tells password managers what to fill in. */}
        <TextField
          label="E-posta"
          type="email"
          placeholder="ornek@eposta.com"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <PasswordField
          label="Şifre"
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register('password')}
        />
        <FormError message={errors.root?.message} />
        <PrimaryButton type="submit" isBusy={isSubmitting}>Giriş yap</PrimaryButton>
      </form>

      <p className="mt-6 border-t border-line pt-5 text-center text-sm text-slate-400">
        Hesabın yok mu?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-accent hover:underline">
          Kayıt ol
        </Link>
      </p>
    </AuthCard>
  )
}
