import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import { getProblem } from '../api/errors'

// Puts the API's answer into the form: field errors under their inputs, the rest above the button.
export function showServerErrors<T extends FieldValues>(error: unknown, form: UseFormReturn<T>) {
  const problem = getProblem(error)
  let isShown = false

  for (const [key, messages] of Object.entries(problem?.errors ?? {})) {
    // The API names fields like C# does ("FullName"), the form like JavaScript does ("fullName").
    const field = key.charAt(0).toLowerCase() + key.slice(1)

    if (field in form.getValues()) {
      form.setError(field as Path<T>, { message: messages.join(' ') })
      isShown = true
    }
  }

  if (!isShown) {
    form.setError('root', { message: problem?.detail ?? 'Bir sorun oluştu. Lütfen tekrar dene.' })
  }
}
