import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Service } from '@/lib/services'

interface ServiceCardProps {
  service: Service
  /** Position in the list, shown as 01, 02… */
  index: number
  /** Compact cards show the one-line summary instead of the full description and tags */
  compact?: boolean
  className?: string
}

export function ServiceCard({ service, index, compact = false, className }: ServiceCardProps) {
  const { slug, icon: Icon, title, summary, description, tags } = service

  return (
    <Link
      to="/services/$slug"
      params={{ slug }}
      className={cn(
        'group relative flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.02] transition-all duration-300',
        'hover:border-red-500/40 hover:bg-white/[0.04] focus-visible:border-red-500/60 focus-visible:outline-none',
        compact ? 'p-6' : 'p-7 sm:p-9',
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 transition-colors group-hover:border-red-500/40 group-hover:text-red-500">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="font-display text-sm text-zinc-600 transition-colors group-hover:text-red-500">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <h3
        className={cn(
          'font-display font-medium tracking-tight text-white',
          compact ? 'mt-6 text-xl' : 'mt-8 text-2xl sm:text-3xl',
        )}
      >
        {title}
      </h3>
      <p className={cn('mt-3 leading-relaxed text-zinc-400', compact && 'text-sm')}>
        {compact ? summary : description}
      </p>

      <div className={cn('mt-auto flex items-end justify-between gap-4', compact ? 'pt-6' : 'pt-8')}>
        {!compact && (
          <p className="text-xs uppercase tracking-wider text-zinc-600">{tags.join(' / ')}</p>
        )}
        <span className="ml-auto inline-flex flex-shrink-0 items-center gap-1 text-sm font-medium text-zinc-300 transition-colors group-hover:text-red-500">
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
