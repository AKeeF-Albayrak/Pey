import { CompassIcon, House } from 'lucide-react'
import { Link } from 'react-router'
import { IconCircle } from '../shared/components/IconCircle'
import { buttonStyles } from '../shared/lib/buttonStyles'

export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-page px-4 text-center text-slate-100">
      <IconCircle icon={CompassIcon} tone="neutral" />
      <p className="font-bold text-accent">404</p>
      <h1 className="text-2xl font-bold">Aradığın sayfa bulunamadı</h1>
      <p className="mt-2 mb-5 text-slate-400">Bağlantı değişmiş veya ilan kaldırılmış olabilir.</p>
      <Link to="/" className={`w-full sm:w-auto ${buttonStyles.primary}`}>
        <House className="size-4" />
        Ana sayfaya dön
      </Link>
    </main>
  )
}
