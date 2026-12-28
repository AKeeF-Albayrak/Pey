import { useId } from 'react'
import type { ComponentProps, ReactNode } from 'react'

type FieldProps = {
  label: string
  hint?: string
  error?: string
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
function Field({ label, hint, error, children }: FieldProps & { children: (props: ControlProps) => ReactNode }) {
  const id = useId() // Unique per field, so label and message point to the right control.
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      {children({
        id,
        className:
          'w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 outline-none scheme-dark ' +
          'focus:border-cyan-400 aria-invalid:border-red-400',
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
export function TextField({ label, hint, error, ...rest }: FieldProps & ComponentProps<'input'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(props) => <input {...props} {...rest} />}
    </Field>
  )
}

export function TextAreaField({ label, hint, error, ...rest }: FieldProps & ComponentProps<'textarea'>) {
  return (
    <Field label={label} hint={hint} error={error}>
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
