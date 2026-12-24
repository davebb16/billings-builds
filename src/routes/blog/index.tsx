import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { PageHero } from '@/components/PageHero'
import { StartCta } from '@/components/StartCta'
import { posts, formatDate } from '@/lib/blog'
import { pageHead } from '@/lib/site'

export const Route = createFileRoute('/blog/')({
  head: () =>
    pageHead({
      title: 'Blog | Website Tips for Builders & Remodelers | Billings Builds',
      description:
        'Practical advice on websites, Google, ads, and AI search for Kansas City builders, remodelers, and high-end service businesses.',
      path: '/blog',
    }),
  component: BlogIndex,
})

function BlogIndex() {
  return (
    <main>
      <PageHero
        eyebrow="Blog"
        title="Straight talk on websites and getting found."
        intro="Practical advice for builders, remodelers, and service businesses. No fluff."
      />

      <section className="py-16 sm:py-24">
        <div className="section-container">
          {posts.length === 0 ? (
            <p className="max-w-xl text-lg text-zinc-400">The first posts are on the way. Check back soon.</p>
          ) : (
            <ul className="border-t border-white/10">
              {posts.map((post) => (
                <li key={post.slug}>
                  <article className="group relative grid gap-3 border-b border-white/10 py-10 lg:grid-cols-[12rem_1fr_auto] lg:gap-10">
                    <p className="text-sm text-zinc-500">
                      <time dateTime={post.date}>{formatDate(post.date)}</time>
                      {post.draft && <span className="ml-2 font-semibold uppercase text-red-500">Draft</span>}
                    </p>
                    <div>
                      <h2 className="font-display text-2xl font-semibold tracking-tight text-white transition-colors group-hover:text-red-500 sm:text-3xl">
                        {/* The link covers the whole row */}
                        <Link to="/blog/$slug" params={{ slug: post.slug }} className="after:absolute after:inset-0">
                          {post.title}
                        </Link>
                      </h2>
                      <p className="mt-3 max-w-2xl leading-relaxed text-zinc-400">{post.description}</p>
                    </div>
                    <p className="flex items-center gap-1.5 text-sm text-zinc-500 lg:self-center">
                      {post.readingMinutes} min read
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </p>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <StartCta />
    </main>
  )
}
