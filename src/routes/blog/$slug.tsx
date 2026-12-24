import type { MouseEvent } from 'react'
import { createFileRoute, Link, notFound, useNavigate } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { StartCta } from '@/components/StartCta'
import { getPost, formatDate } from '@/lib/blog'
import { pageHead, SITE_URL } from '@/lib/site'
import { BUSINESS_ID } from '@/lib/business'

export const Route = createFileRoute('/blog/$slug')({
  loader: async ({ params }) => {
    const post = await getPost(params.slug)
    if (!post) throw notFound()
    return post
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { slug, title, description, date, updated } = loaderData
    const path = `/blog/${slug}`
    return pageHead({
      title: `${title} | Billings Builds`,
      shareTitle: title,
      description,
      path,
      type: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: title,
        description,
        datePublished: date,
        dateModified: updated ?? date,
        url: `${SITE_URL}${path}`,
        mainEntityOfPage: `${SITE_URL}${path}`,
        image: `${SITE_URL}/share-favicon.png`,
        author: { '@type': 'Person', name: 'David Billings', url: `${SITE_URL}/about` },
        publisher: { '@id': BUSINESS_ID },
      },
    })
  },
  component: PostPage,
})

function PostPage() {
  const post = Route.useLoaderData()
  const navigate = useNavigate()

  // Links in the Markdown to our own pages (like /start) use the router instead of reloading the page
  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as HTMLElement).closest('a')
    const href = link?.getAttribute('href')
    if (!href?.startsWith('/') || href.startsWith('//')) return
    event.preventDefault()
    navigate({ href })
  }

  return (
    <main>
      <article>
        <header className="relative border-b border-white/8 bg-background pt-32 pb-14 sm:pt-40 sm:pb-20">
          <div aria-hidden="true" className="dot-texture absolute inset-0" />
          <div className="section-container relative max-w-4xl">
            <Link to="/blog" className="group mb-8 inline-flex items-center text-sm text-zinc-500 hover:text-white">
              <ArrowLeft className="mr-1.5 h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
              All posts
            </Link>
            <h1 className="font-display text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.02] tracking-tight text-white">
              {post.title}
            </h1>
            <p className="mt-6 text-sm text-zinc-500">
              By <Link to="/about" className="text-zinc-300 hover:text-white">David Billings</Link>
              {' · '}
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              {' · '}
              {post.readingMinutes} min read
              {post.draft && <span className="ml-2 font-semibold uppercase text-red-500">Draft</span>}
            </p>
          </div>
        </header>

        <div className="section-container max-w-4xl py-14 sm:py-20">
          {/* Our own Markdown, turned into HTML at build time (vite.config.ts) */}
          <div className="prose-post max-w-3xl" onClick={handleClick} dangerouslySetInnerHTML={{ __html: post.html }} />
        </div>
      </article>

      <StartCta />
    </main>
  )
}
