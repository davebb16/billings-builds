import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { ServiceImage } from '@/components/ServiceImage'
import type { Service } from '@/lib/services'
import { cn } from '@/lib/utils'

interface ServiceCardProps {
  service: Service
  /** The main service (website design): bigger, with its "what you get" list */
  featured?: boolean
}

/** Linked card for one service on the /services page */
export function ServiceCard({ service, featured = false }: ServiceCardProps) {
  const { path, name, summary, image, page } = service

  return (
    <Link
      to={path}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-card transition-colors hover:border-red-500/40',
        featured && 'lg:grid lg:grid-cols-[1.15fr_1fr]',
      )}
    >
      <div className={cn('overflow-hidden', featured && 'lg:order-last')}>
        <ServiceImage
          image={image}
          loading="lazy"
          className="aspect-[16/10] h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>

      <div className={cn('flex flex-1 flex-col p-6 sm:p-8', featured && 'lg:p-12')}>
        <h3
          className={cn(
            'font-display font-semibold tracking-tight text-white',
            featured ? 'text-3xl sm:text-4xl' : 'text-2xl',
          )}
        >
          {name}
        </h3>
        <p className={cn('mt-3 leading-relaxed text-zinc-400', featured && 'text-lg')}>{summary}</p>

        {featured && (
          <ul className="mt-8 grid gap-x-6 gap-y-3 text-sm text-zinc-300 sm:grid-cols-2">
            {page.included.map(({ title }) => (
              <li key={title} className="flex items-center gap-2.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                {title}
              </li>
            ))}
          </ul>
        )}

        <span className="mt-auto inline-flex items-center pt-8 text-sm font-medium text-red-500 group-hover:text-red-400">
          {featured ? 'See website design' : `See ${name}`}
          <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}
