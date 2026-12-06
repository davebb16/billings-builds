import type { ComponentProps } from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

type SectionBadgeProps = ComponentProps<typeof Badge>

export function SectionBadge({ className, ...props }: SectionBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn('mb-5 border-0 bg-transparent px-0 text-xs font-semibold uppercase tracking-[0.2em] text-red-500', className)}
      {...props}
    />
  )
}
