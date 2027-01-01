import { useRef } from 'react'
import type { ReactNode } from 'react'
import { buttonStyles } from '../lib/buttonStyles'

type ConfirmDialogProps = {
  trigger: ReactNode // What the button that opens the dialog says.
  question: string
  confirmLabel: string
  isBusy: boolean
  onConfirm: () => void
}

// A red button that asks once more before it does something that can't be undone. <dialog> is the
// browser's own: showModal() blocks the page behind it, and Esc closes it.
export function ConfirmDialog({ trigger, question, confirmLabel, isBusy, onConfirm }: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button
        type="button"
        disabled={isBusy}
        onClick={() => dialog.current?.showModal()}
        className={buttonStyles.danger}
      >
        {isBusy ? 'Bekle...' : trigger}
      </button>

      <dialog
        ref={dialog}
        className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-xl border border-line bg-panel p-6 text-base text-slate-100 backdrop:bg-black/60"
      >
        <p className="mb-5">{question}</p>
        <div className="grid grid-cols-2 gap-3">
          {/* First on purpose: the browser focuses the first button, and Enter must be harmless. */}
          <button type="button" onClick={() => dialog.current?.close()} className={buttonStyles.dark}>
            Vazgeç
          </button>
          <button
            type="button"
            onClick={() => {
              dialog.current?.close()
              onConfirm()
            }}
            className={buttonStyles.danger}
          >
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  )
}
