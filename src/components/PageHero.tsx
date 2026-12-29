import type { ReactNode } from 'react'
import { SectionBadge } from '@/components/SectionBadge'
import { cn } from '@/lib/utils'

interface PageHeroProps {
  eyebrow: string
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
  /** Shown to the right of the title from lg up, below it on smaller screens */
  aside?: ReactNode
  className?: string
}

/** Plain page header (FAQ, blog, start): dot texture on an opaque background, left-aligned */
export function PageHero({ eyebrow, title, intro, children, aside, className }: PageHeroProps) {
  return (
    <section className={cn('relative border-b border-white/8 bg-background pt-[calc(8rem+var(--promo-h))] pb-16 sm:pt-[calc(10rem+var(--promo-h))] sm:pb-20', className)}>
      <div aria-hidden="true" className="dot-texture absolute inset-0" />
      <div
        className={cn(
          'section-container relative',
          aside && 'grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-center lg:gap-16',
        )}
      >
        <div>
          <SectionBadge>{eyebrow}</SectionBadge>
          <h1 className="max-sm:leading-[1.12] max-w-4xl font-display text-[clamp(2.125rem,6vw,5rem)] font-semibold leading-[0.95] tracking-tight text-white">
            {title}
          </h1>
          {intro && <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">{intro}</p>}
          {children}
        </div>
        {aside}
      </div>
    </section>
  )
}
