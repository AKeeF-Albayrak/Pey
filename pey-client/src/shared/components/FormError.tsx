// role="alert" makes screen readers read the message as soon as it appears.
export function FormError({ message }: { message: string | undefined }) {
  if (!message) {
    return null
  }

  return (
    <p role="alert" className="rounded-lg border border-danger bg-danger-soft px-3 py-2 text-sm text-red-300">
      {message}
    </p>
  )
}
