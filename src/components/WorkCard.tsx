import { ArrowUpRight, ImageIcon } from 'lucide-react'
import { type WorkProject } from '@/lib/work'
import { RevealCompare } from '@/components/RevealCompare'
import { isLiveUrl } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface WorkCardProps {
  project: WorkProject
  /** The first project: spans the full width on large screens */
  large?: boolean
  /** Show the name/type caption under the screenshot (off when the section already names the project) */
  caption?: boolean
}

/**
 * One featured project: big screenshot, name, type, and a link to the live site once it has one.
 * A large card for a project with a `before` screenshot shows the reveal card (old site with a Fix this site button that transforms it into the new one) instead
 */
export function WorkCard({ project, large = false, caption = true }: WorkCardProps) {
  const { url, image, before, concept } = project
  const live = isLiveUrl(url)
  const compare = large && image && before

  if (compare) {
    return (
      <article>
        <RevealCompare before={before} after={image} width={before.width} height={before.height} />
        {caption && <Caption project={project} large live={live} />}
      </article>
    )
  }

  return (
    <article className="group">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-card shadow-2xl shadow-black/30">
        {image ? (
          <img
            src={image.src}
            srcSet={image.srcSet}
            sizes={large ? '(min-width: 1280px) 1216px, 100vw' : '(min-width: 1024px) 600px, 100vw'}
            alt={image.alt}
            width={1600}
            height={952}
            loading="lazy"
            decoding="async"
            className="aspect-[1600/952] h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        ) : (
          // Empty frame until there's a real screenshot
          <div className="dot-texture flex aspect-[1600/952] w-full flex-col items-center justify-center gap-3 text-zinc-600">
            <ImageIcon className="h-8 w-8" aria-hidden="true" />
            <span className="text-sm">Project screenshot</span>
          </div>
        )}
        {concept && (
          <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-zinc-950/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            Concept
          </span>
        )}
      </div>

      {caption && <Caption project={project} large={large} live={live} />}
    </article>
  )
}

function Caption({ project, large, live }: { project: WorkProject; large: boolean; live: boolean }) {
  const { name, type, url } = project

  return (
    <div className={cn('mt-5 flex items-start justify-between gap-4', large && 'sm:mt-6')}>
      <div>
        <h3 className={cn('font-display font-semibold tracking-tight text-white', large ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl')}>
          {name}
        </h3>
        <p className="mt-1 text-sm text-zinc-500">{type}</p>
      </div>
      {live && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300 transition-colors hover:border-red-500/40 hover:text-white"
        >
          Visit site
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(opens {name} in a new tab)</span>
        </a>
      )}
    </div>
  )
}
