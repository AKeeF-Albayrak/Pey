import { z } from 'zod'

const email = z.email('Geçerli bir e-posta adresi yaz.').max(256, 'E-posta adresi çok uzun.')

// No password rules at login, like in the API: a wrong password is just wrong.
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Şifreni yaz.'),
})

// Same rules as the API (IdentityModule), checked here only to answer faster. The API checks again,
// because a request can also be sent without this form.
export const registerSchema = z.object({
  fullName: z.string().trim().min(1, 'Adını ve soyadını yaz.').max(100, 'En fazla 100 karakter olabilir.'),
  email,
  password: z
    .string()
    .min(8, 'Şifre en az 8 karakter olmalı.')
    .regex(/[a-z]/, 'Şifrede en az bir küçük harf olmalı.')
    .regex(/[A-Z]/, 'Şifrede en az bir büyük harf olmalı.')
    .regex(/[0-9]/, 'Şifrede en az bir rakam olmalı.'),
})

export const resendSchema = z.object({ email })

// The TypeScript types come from the schemas, so the two can't drift apart.
export type LoginForm = z.infer<typeof loginSchema>
export type RegisterForm = z.infer<typeof registerSchema>
export type ResendForm = z.infer<typeof resendSchema>
