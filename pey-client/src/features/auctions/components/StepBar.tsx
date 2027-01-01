import { Check } from 'lucide-react'

type StepBarProps = {
  steps: readonly string[]
  current: number // Counted from 0.
  onSelect: (step: number) => void
}

export function StepBar({ steps, current, onSelect }: StepBarProps) {
  return (
    <nav aria-label="Adımlar" className="rounded-xl border border-line bg-panel p-4">
      {/* Phone: no room for four names, so the current one and a row of lines. */}
      <div className="sm:hidden">
        <p className="flex justify-between font-semibold">
          <span>
            Adım {current + 1} / {steps.length}: {steps[current]}
          </span>
          <span className="text-accent">%{((current + 1) / steps.length) * 100}</span>
        </p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {steps.map((step, index) => (
            <span key={step} className={`h-1.5 rounded-full ${index <= current ? 'bg-accent' : 'bg-line'}`} />
          ))}
        </div>
      </div>

      <ol className="hidden grid-cols-4 gap-3 sm:grid">
        {steps.map((step, index) => (
          <li key={step}>
            {/* Only back: going forward must pass through "Devam et", which checks the fields. */}
            <button
              type="button"
              disabled={index >= current}
              aria-current={index === current ? 'step' : undefined}
              onClick={() => onSelect(index)}
              className="flex w-full items-center gap-3 rounded-lg border border-line bg-page px-3 py-2.5 text-left text-sm font-medium enabled:cursor-pointer enabled:hover:bg-line aria-[current]:border-accent aria-[current]:bg-accent-soft"
            >
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  index <= current ? 'bg-accent text-page' : 'bg-line'
                }`}
              >
                {index < current ? <Check className="size-4" /> : index + 1}
              </span>
              {step}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}
