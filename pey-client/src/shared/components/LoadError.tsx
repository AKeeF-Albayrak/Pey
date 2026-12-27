import { Message } from './Message'

type LoadErrorProps = {
  text: string
  isRetrying: boolean
  onRetry: () => void
}

export function LoadError({ text, isRetrying, onRetry }: LoadErrorProps) {
  return (
    <Message text={text}>
      <button
        type="button"
        disabled={isRetrying}
        onClick={onRetry}
        className="cursor-pointer text-cyan-400 hover:underline disabled:opacity-40"
      >
        {isRetrying ? 'Deneniyor...' : 'Tekrar dene'}
      </button>
    </Message>
  )
}
