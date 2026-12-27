import { useId } from 'react'
import type { ComponentProps } from 'react'

type TextFieldProps = ComponentProps<'input'> & {
  label: string
  hint?: string
  error?: string
}

// ...inputProps passes everything else (type, autoComplete, and what React Hook Form's register()
// returns: name, ref, onChange, onBlur) straight to the input.
export function TextField({ label, hint, error, ...inputProps }: TextFieldProps) {
  const id = useId() // Unique per field, so label and message point to the right input.
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error !== undefined}
        aria-describedby={message ? messageId : undefined}
        className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 outline-none focus:border-cyan-400 aria-invalid:border-red-400"
        {...inputProps}
      />
      {message && (
        <p id={messageId} className={`mt-1 text-sm ${error ? 'text-red-400' : 'text-slate-400'}`}>
          {message}
        </p>
      )}
    </div>
  )
}
