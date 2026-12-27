import type { ReactNode } from 'react'

// A box with one sentence and an optional way out (a link or a button) under it.
export function Message({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center">
      <p className="mb-3">{text}</p>
      {children}
    </div>
  )
}
