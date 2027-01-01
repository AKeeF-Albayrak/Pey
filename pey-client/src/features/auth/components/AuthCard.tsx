import type { ReactNode } from 'react'

type AuthCardProps = { title: string; subtitle?: string; children: ReactNode }

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <section className="mx-auto w-full max-w-md rounded-xl border border-line bg-panel p-6 sm:p-8">
      <h1 className="text-2xl font-bold">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}
