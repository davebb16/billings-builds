import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type CtaButtonProps = ComponentProps<typeof Button>

export function CtaButton({ className, ...props }: CtaButtonProps) {
  return (
    <Button
      className={cn(
        // red-600 (not 500) so white text meets WCAG AA contrast (4.9:1)
        'bg-red-600 text-on-red font-semibold cursor-pointer',
        'shadow-md shadow-red-500/15',
        // Hover: the red deepens slightly, nothing else on the button moves
        'transition-[background-color,scale] duration-200 ease-out hover:bg-red-700 active:scale-[0.98]',
        // A trailing ArrowRight rests as a chevron (its line is hidden); on hover the line draws in and it slides forward
        '[&>.lucide-arrow-right]:-translate-x-1 [&>.lucide-arrow-right]:transition-[translate] [&>.lucide-arrow-right]:duration-200 [&>.lucide-arrow-right]:ease-out',
        'hover:[&>.lucide-arrow-right]:translate-x-0 focus-visible:[&>.lucide-arrow-right]:translate-x-0',
        '[&>.lucide-arrow-right>path:first-child]:origin-right [&>.lucide-arrow-right>path:first-child]:scale-x-0 [&>.lucide-arrow-right>path:first-child]:[transform-box:fill-box] [&>.lucide-arrow-right>path:first-child]:transition-[scale] [&>.lucide-arrow-right>path:first-child]:duration-200 [&>.lucide-arrow-right>path:first-child]:ease-out',
        'hover:[&>.lucide-arrow-right>path:first-child]:scale-x-100 focus-visible:[&>.lucide-arrow-right>path:first-child]:scale-x-100',
        // Reduced motion: the color and arrow just switch
        'motion-reduce:transition-colors motion-reduce:active:scale-100 motion-reduce:[&>.lucide-arrow-right]:transition-none motion-reduce:[&>.lucide-arrow-right>path:first-child]:transition-none',
        className,
      )}
      {...props}
    />
  )
}
