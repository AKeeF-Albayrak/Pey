import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'

type FieldProps = {
  label: string
  hint?: string
  error?: string
  counter?: string // Small text on the right of the label, e.g. "41 / 200".
}

// What the label and the message need the input to have, so all three belong together.
type ControlProps = {
  id: string
  className: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

// The label above and the message below are the same for every kind of input; only the control in
// the middle differs. "children" is a function that receives the shared props and draws it.
function Field({ label, hint, error, counter, children }: FieldProps & { children: (props: ControlProps) => ReactNode }) {
  const id = useId() // Unique per field, so label and message point to the right control.
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div>
      <div className="mb-1 flex items-end justify-between gap-4 text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        {counter && <span className="text-slate-400 tabular-nums">{counter}</span>}
      </div>
      {children({
        id,
        className:
          'w-full rounded-lg border border-line bg-page px-3 py-2 outline-none scheme-dark placeholder:text-slate-500 ' +
          'focus:border-accent aria-invalid:border-red-400',
        'aria-invalid': error !== undefined,
        'aria-describedby': message ? messageId : undefined,
      })}
      {message && (
        <p id={messageId} className={`mt-1 text-sm ${error ? 'text-red-400' : 'text-slate-400'}`}>
          {message}
        </p>
      )}
    </div>
  )
}

// ...rest passes everything else (type, autoComplete, and what React Hook Form's register()
// returns: name, ref, onChange, onBlur) straight to the control.
export function TextField({ label, hint, error, counter, ...rest }: FieldProps & ComponentProps<'input'>) {
  return (
    <Field label={label} hint={hint} error={error} counter={counter}>
      {(props) => <input {...props} {...rest} />}
    </Field>
  )
}

// A text field with an eye in it that shows or hides what was typed.
export function PasswordField({ label, hint, error, ...rest }: FieldProps & ComponentProps<'input'>) {
  const [isVisible, setIsVisible] = useState(false)
  const Icon = isVisible ? EyeOff : Eye

  return (
    <Field label={label} hint={hint} error={error}>
      {({ className, ...props }) => (
        <div className="relative">
          <input {...props} {...rest} type={isVisible ? 'text' : 'password'} className={`${className} pr-11`} />
          {/* type="button": without it, a button inside a form sends the form. */}
          <button
            type="button"
            aria-label={isVisible ? 'Şifreyi gizle' : 'Şifreyi göster'}
            onClick={() => setIsVisible(!isVisible)}
            className="absolute inset-y-0 right-0 cursor-pointer px-3 text-slate-400 hover:text-slate-100"
          >
            <Icon className="size-5" />
          </button>
        </div>
      )}
    </Field>
  )
}

export function TextAreaField({ label, hint, error, counter, ...rest }: FieldProps & ComponentProps<'textarea'>) {
  return (
    <Field label={label} hint={hint} error={error} counter={counter}>
      {(props) => <textarea {...props} {...rest} />}
    </Field>
  )
}

export function SelectField({ label, hint, error, ...rest }: FieldProps & ComponentProps<'select'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(props) => <select {...props} {...rest} />}
    </Field>
  )
}
