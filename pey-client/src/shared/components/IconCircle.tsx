import type { LucideIcon } from 'lucide-react'

const tones = {
  neutral: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-red-300',
}

type IconCircleProps = {
  icon: LucideIcon // The icon component itself, not <Icon />: the size is decided here.
  tone: keyof typeof tones
  isSpinning?: boolean
}

// The round icon above the title on result pages (email confirmed, payment failed, 404...).
export function IconCircle({ icon: Icon, tone, isSpinning = false }: IconCircleProps) {
  return (
    <span className={`mx-auto mb-4 flex size-14 items-center justify-center rounded-full ${tones[tone]}`}>
      <Icon className={`size-7 ${isSpinning ? 'animate-spin' : ''}`} />
    </span>
  )
}
