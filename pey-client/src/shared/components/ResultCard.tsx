import type { ComponentProps, ReactNode } from 'react'
import { IconCircle } from './IconCircle'

// ComponentProps<typeof IconCircle>: takes the same props as the circle and passes them on.
type ResultCardProps = ComponentProps<typeof IconCircle> & { title: string; children: ReactNode }

// A centered card that says how something ended: email confirmed, link expired, payment failed.
export function ResultCard({ title, children, ...circle }: ResultCardProps) {
  return (
    <section className="rounded-xl border border-line bg-panel p-6 text-center sm:p-8">
      <IconCircle {...circle} />
      <h1 className="mb-2 text-xl font-bold">{title}</h1>
      {children}
    </section>
  )
}
