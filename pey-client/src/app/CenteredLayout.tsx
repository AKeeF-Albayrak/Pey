import { Outlet } from 'react-router'
import { Logo } from '../shared/components/Logo'

// The frame for pages that are about one thing only (login, register, payment result): no menu and
// no search box, just the logo and a card in the middle of the screen.
export function CenteredLayout() {
  return (
    // dvh and not vh: on a phone it leaves out the browser's address bar.
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-page px-4 py-8 text-slate-100">
      <Logo />
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </main>
  )
}
