import { zodResolver } from '@hookform/resolvers/zod'
import { Mail } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { FormError } from '../../../shared/components/FormError'
import { PrimaryButton } from '../../../shared/components/PrimaryButton'
import { PasswordField, TextField } from '../../../shared/components/Field'
import { ResultCard } from '../../../shared/components/ResultCard'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { showServerErrors } from '../../../shared/lib/showServerErrors'
import { register } from '../api/authApi'
import { AuthCard } from '../components/AuthCard'
import { registerSchema } from '../schemas'
import type { RegisterForm } from '../schemas'

export function RegisterPage() {
  const location = useLocation()
  const [sentTo, setSentTo] = useState<string>()
  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '' },
  })
  const { errors, isSubmitting } = form.formState

  async function onSubmit(values: RegisterForm) {
    try {
      await register(values)
      setSentTo(values.email)
    } catch (error) {
      showServerErrors(error, form)
    }
  }

  // The same screen for a new and an already registered email, like the API's answer: otherwise
  // anyone could type in addresses here and find out who has an account.
  if (sentTo) {
    return (
      <ResultCard icon={Mail} tone="neutral" title="E-postanı kontrol et">
        <p className="mb-5 text-slate-400 wrap-break-word">
          <strong className="text-slate-100">{sentTo}</strong> adresine bir e-posta gönderdik. Devam etmek için içindeki
          yönergeyi izle.
        </p>
        <Link to="/login" state={location.state} className={`w-full ${buttonStyles.primary}`}>
          Giriş yap
        </Link>
      </ResultCard>
    )
  }

  return (
    <AuthCard title="Kayıt ol" subtitle="Ücretsiz hesap oluştur, ilan ver veya tekliflere katıl.">
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <TextField
          label="Ad soyad"
          placeholder="Deniz Kaya"
          autoComplete="name"
          error={errors.fullName?.message}
          {...form.register('fullName')}
        />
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
          autoComplete="new-password"
          hint="En az 8 karakter, 1 büyük harf, 1 küçük harf ve 1 rakam içermelidir."
          error={errors.password?.message}
          {...form.register('password')}
        />
        <FormError message={errors.root?.message} />
        <PrimaryButton type="submit" isBusy={isSubmitting}>Kayıt ol</PrimaryButton>
      </form>

      <p className="mt-6 border-t border-line pt-5 text-center text-sm text-slate-400">
        Zaten hesabın var mı?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-accent hover:underline">
          Giriş yap
        </Link>
      </p>
    </AuthCard>
  )
}
