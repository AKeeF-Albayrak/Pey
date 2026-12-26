import { Link, Outlet, ScrollRestoration } from 'react-router'

// The frame around every page. It stays on screen while the page inside it changes.
export function Layout() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-4">
          {/* Link instead of <a>: an <a> reloads the whole site and the query cache is lost. */}
          <Link to="/" className="text-2xl font-bold text-cyan-400">
            Pey
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {/* The page that matches the current address is rendered here. */}
        <Outlet />
      </main>

      {/* Starts a new page at the top and returns to the old position on "back", like a normal site. */}
      <ScrollRestoration />
    </div>
  )
}
