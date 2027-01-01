import { Search } from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'

export function SearchBox() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [searchParams] = useSearchParams()
  const currentText = pathname === '/search' ? (searchParams.get('q') ?? '') : ''

  return (
    <search>
      {/* A function as "action" is React's: it gets what the inputs hold, and nothing is reloaded.
          key: the input reads defaultValue only once, so a new search makes a new form. */}
      <form
        key={currentText}
        action={(data) => navigate({ pathname: '/search', search: `?${new URLSearchParams({ q: String(data.get('q')) })}` })}
        className="relative"
      >
        <input
          name="q"
          type="search"
          aria-label="İlan ara"
          placeholder="İlan, marka veya kategori ara..."
          defaultValue={currentText}
          className="w-full rounded-lg border border-line bg-panel py-2 pr-11 pl-4 text-sm outline-none scheme-dark placeholder:text-slate-400 focus:border-accent"
        />
        <button
          type="submit"
          aria-label="Ara"
          className="absolute inset-y-0 right-0 cursor-pointer px-3 text-slate-400 hover:text-slate-100"
        >
          <Search className="size-5" />
        </button>
      </form>
    </search>
  )
}
