import type { ComponentProps } from 'react'

type PrimaryButtonProps = ComponentProps<'button'> & { isBusy: boolean }

// Disabled while the request runs, so a double click can't send it twice.
export function PrimaryButton({ isBusy, children, ...buttonProps }: PrimaryButtonProps) {
  return (
    <button
      type="button"
      disabled={isBusy}
      className="w-full cursor-pointer rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-slate-900 hover:bg-cyan-300 disabled:cursor-default disabled:opacity-50"
      {...buttonProps}
    >
      {isBusy ? 'Bekle...' : children}
    </button>
  )
}
