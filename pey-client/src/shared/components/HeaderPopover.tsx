import { useId } from 'react'
import type { ReactNode } from 'react'
import { buttonStyles } from '../lib/buttonStyles'

type HeaderPopoverProps = {
  label: string // Read by screen readers; the button may show only an icon.
  button: ReactNode
  children: ReactNode
}

// A button in the header that opens a small box below it. It uses the browser's own popover:
// "popover" on the box and "popoverTarget" on the button are enough for opening it, closing it with
// Esc or a click outside, and drawing it above everything else. No useState needed.
export function HeaderPopover({ label, button, children }: HeaderPopoverProps) {
  const id = useId()

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={label}
        className={`relative min-w-0 max-sm:px-2.5 ${buttonStyles.secondary}`}
      >
        {button}
      </button>

      {/* An open popover is placed relative to the page, not to the button. The "right" value is the
          edge of the centered page content (max-w-7xl), or 1rem on a small screen.
          onClick: a click on a link inside also closes the box, because the page doesn't reload. */}
      <div
        id={id}
        popover="auto"
        onClick={(event) => event.currentTarget.hidePopover()}
        className="absolute top-16 right-[max(1rem,calc(50%-39rem))] left-auto w-64 rounded-xl border border-line bg-panel p-2 text-sm text-slate-100 shadow-lg"
      >
        {children}
      </div>
    </>
  )
}
