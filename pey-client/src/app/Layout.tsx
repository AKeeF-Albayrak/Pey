import { Outlet, ScrollRestoration } from 'react-router'
import { UserMenu } from '../features/auth/components/UserMenu'
import { SearchBox } from '../features/search/components/SearchBox'
import { Logo } from '../shared/components/Logo'

// The frame around most pages. It stays on screen while the page inside it changes.
export function Layout() {
  return (
    <div className="min-h-screen bg-page text-slate-100">
      <header className="border-b border-line">
        {/* Phone: logo and menu on the first line, the search box below them (order-last, w-full).
            From md on there is room for all three on one line. */}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <div className="order-last w-full md:order-none md:max-w-md md:flex-1">
            <SearchBox />
          </div>
          <UserMenu />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* The page that matches the current address is rendered here. */}
        <Outlet />
      </main>

      {/* Starts a new page at the top and returns to the old position on "back", like a normal site. */}
      <ScrollRestoration />
    </div>
  )
}
