import { Gavel } from 'lucide-react'
import { Link } from 'react-router'

export function Logo() {
  return (
    // Link instead of <a>: an <a> reloads the whole site and the query cache is lost.
    <Link to="/" className="flex shrink-0 items-center gap-2 text-xl font-bold">
      <span className="rounded-lg bg-accent p-2 text-page">
        <Gavel className="size-5" />
      </span>
      Pey
    </Link>
  )
}
