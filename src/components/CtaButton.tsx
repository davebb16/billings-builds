import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type CtaButtonProps = ComponentProps<typeof Button>

export function CtaButton({ className, ...props }: CtaButtonProps) {
  return (
    <Button
      className={cn(
        // red-600 (not 500) so white text meets WCAG AA contrast (4.9:1)
        'bg-red-600 text-on-red hover:bg-red-700 font-semibold cursor-pointer',
        'transition-all duration-200 hover:-translate-y-0.5',
        'shadow-md shadow-red-500/20',
        className,
      )}
      {...props}
    />
  )
}
