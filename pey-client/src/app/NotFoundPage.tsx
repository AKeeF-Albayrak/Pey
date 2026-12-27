import { Link } from 'react-router'
import { Message } from '../shared/components/Message'

export function NotFoundPage() {
  return (
    <Message text="Aradığın sayfa bulunamadı.">
      <Link to="/" className="text-cyan-400 hover:underline">
        Ana sayfaya dön
      </Link>
    </Message>
  )
}
