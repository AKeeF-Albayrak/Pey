import type { ComponentProps } from 'react'
import { buttonStyles } from '../lib/buttonStyles'

type PrimaryButtonProps = ComponentProps<'button'> & { isBusy: boolean }

// Disabled while the request runs, so a double click can't send it twice.
export function PrimaryButton({ isBusy, children, ...buttonProps }: PrimaryButtonProps) {
  return (
    <button type="button" disabled={isBusy} className={`w-full ${buttonStyles.primary}`} {...buttonProps}>
      {isBusy ? 'Bekle...' : children}
    </button>
  )
}
