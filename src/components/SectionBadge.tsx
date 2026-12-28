import type { ComponentProps } from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

type SectionBadgeProps = ComponentProps<typeof Badge> & {
  /** Optional step number shown before the label (homepage sections: "01", "02"…) */
  number?: string
}

export function SectionBadge({ className, number, children, ...props }: SectionBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'mb-5 border-0 bg-transparent px-0 text-xs font-semibold uppercase tracking-[0.2em] text-red-500',
        number && 'gap-3',
        className,
      )}
      {...props}
    >
      {number && (
        <>
          <span className="tabular-nums">{number}</span>
          <span aria-hidden="true" className="h-px w-6 bg-current opacity-50" />
        </>
      )}
      {children}
    </Badge>
  )
}
