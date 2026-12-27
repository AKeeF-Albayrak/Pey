import type { ReactNode } from 'react'

// Disabled while the request runs, so a double click can't send the form twice.
export function SubmitButton({ isSubmitting, children }: { isSubmitting: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      className="w-full cursor-pointer rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-slate-900 hover:bg-cyan-300 disabled:cursor-default disabled:opacity-50"
    >
      {isSubmitting ? 'Bekle...' : children}
    </button>
  )
}
