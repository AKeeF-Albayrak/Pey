import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { FormError } from '../../../shared/components/FormError'
import { PrimaryButton } from '../../../shared/components/PrimaryButton'
import { TextField } from '../../../shared/components/Field'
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
      <AuthCard title="E-postanı kontrol et">
        <p className="text-slate-300 wrap-break-word">
          <strong>{sentTo}</strong> adresine bir e-posta gönderdik. Devam etmek için içindeki yönergeyi izle.
        </p>
        <Link to="/login" state={location.state} className="mt-6 inline-block text-cyan-400 hover:underline">
          Giriş yap
        </Link>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Kayıt ol">
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <TextField
          label="Ad soyad"
          autoComplete="name"
          error={errors.fullName?.message}
          {...form.register('fullName')}
        />
        <TextField
          label="E-posta"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <TextField
          label="Şifre"
          type="password"
          autoComplete="new-password"
          hint="En az 8 karakter; büyük harf, küçük harf ve rakam içermeli."
          error={errors.password?.message}
          {...form.register('password')}
        />
        <FormError message={errors.root?.message} />
        <PrimaryButton type="submit" isBusy={isSubmitting}>Kayıt ol</PrimaryButton>
      </form>

      <p className="mt-6 text-sm text-slate-400">
        Zaten hesabın var mı?{' '}
        <Link to="/login" state={location.state} className="text-cyan-400 hover:underline">
          Giriş yap
        </Link>
      </p>
    </AuthCard>
  )
}
