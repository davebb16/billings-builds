import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type CtaButtonProps = ComponentProps<typeof Button>

export function CtaButton({ className, ...props }: CtaButtonProps) {
  return (
    <Button
      className={cn(
        // red-600 (not 500) so white text meets WCAG AA contrast (4.9:1)
        'relative isolate overflow-hidden bg-red-600 text-on-red font-semibold cursor-pointer',
        'shadow-md shadow-red-500/20',
        // Hover: lifts a little, the glow grows, the red deepens, and the arrow nudges forward
        'transition-[translate,scale,background-color,box-shadow] duration-300 ease-out',
        'hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-lg hover:shadow-red-500/35',
        'active:translate-y-0 active:scale-[0.98] active:duration-100',
        '[&>svg:last-child]:transition-transform [&>svg:last-child]:duration-300 [&>svg:last-child]:ease-out hover:[&>svg:last-child]:translate-x-1',
        // A soft light sweep across the button (fixed white so it stays light in light mode)
        "before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:-z-10 before:w-1/2 before:-translate-x-[150%] before:-skew-x-12 before:bg-gradient-to-r before:from-transparent before:via-[#fff]/25 before:to-transparent before:content-['']",
        'before:transition-transform before:duration-700 before:ease-out hover:before:translate-x-[250%]',
        // Reduced motion: color change only
        'motion-reduce:transition-colors motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 motion-reduce:before:hidden motion-reduce:hover:[&>svg:last-child]:translate-x-0',
        className,
      )}
      {...props}
    />
  )
}
