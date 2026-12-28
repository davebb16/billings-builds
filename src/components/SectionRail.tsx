import { cn } from '@/lib/utils'

interface SectionRailProps {
  number: string
  label: string
  className?: string
}

/**
 * Vertical section marker in the left margin (from `lg` up): the number, a line, the label reading bottom to top,
 * then another line. Put it inside a `relative` container with `lg:pl-28` so the content clears it. Below `lg` it's
 * hidden: show a `SectionBadge` with the same number and label there instead (`lg:hidden`).
 */
export function SectionRail({ number, label, className }: SectionRailProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute top-1 left-8 hidden flex-col items-center gap-5 text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500 lg:flex',
        className,
      )}
    >
      <span className="rotate-180 tabular-nums [writing-mode:vertical-rl]">{number}</span>
      <span className="h-24 w-px bg-white/15" />
      <span className="rotate-180 whitespace-nowrap [writing-mode:vertical-rl]">{label}</span>
      <span className="h-24 w-px bg-white/15" />
    </div>
  )
}
