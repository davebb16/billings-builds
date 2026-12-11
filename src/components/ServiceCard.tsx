import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Service } from '@/lib/services'
import { ServiceImage } from '@/components/ServiceImage'

interface ServiceCardProps {
  service: Service
  className?: string
  /** Load the image right away at high priority (the first card is above the fold on phones) */
  priority?: boolean
}

export function ServiceCard({ service, className, priority = false }: ServiceCardProps) {
  const { slug, title, summary, image } = service

  return (
    <Link
      to="/services/$slug"
      params={{ slug }}
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-card transition-all duration-300',
        'hover:border-red-500/40 focus-visible:border-red-500/60 focus-visible:outline-none',
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-white/10 bg-zinc-900">
        <ServiceImage image={image} loading={priority ? undefined : 'lazy'} priority={priority} className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-medium tracking-tight text-white">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">{summary}</p>
        <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-zinc-300 transition-colors group-hover:text-red-500">
          Learn more
          <ArrowUpRight
            className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  )
}
