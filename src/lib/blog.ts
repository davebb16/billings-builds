// Blog posts live in src/content/blog/<slug>.md (see the blog-posts plugin in vite.config.ts).
// Drafts (`draft: true`) show on the dev server only: production builds leave them out of the
// blog, the footer, the sitemap, and the prerendered pages.

export interface PostMeta {
  slug: string
  title: string
  description: string
  /** YYYY-MM-DD */
  date: string
  /** YYYY-MM-DD, if the post was changed after publishing */
  updated?: string
  draft: boolean
  readingMinutes: number
}

export interface Post extends PostMeta {
  html: string
}

// Titles and dates only, bundled with the site (small)
const metaModules = import.meta.glob<PostMeta>('/src/content/blog/*.md', {
  eager: true,
  query: '?meta',
  import: 'meta',
})
// Each post's HTML, loaded only when someone opens that post
const htmlLoaders = import.meta.glob<string>('/src/content/blog/*.md', { import: 'html' })

/** Newest first */
export const posts: PostMeta[] = Object.values(metaModules)
  .filter((post) => import.meta.env.DEV || !post.draft)
  .sort((a, b) => b.date.localeCompare(a.date))

export async function getPost(slug: string): Promise<Post | undefined> {
  const meta = posts.find((post) => post.slug === slug)
  const load = htmlLoaders[`/src/content/blog/${slug}.md`]
  if (!meta || !load) return undefined
  return { ...meta, html: await load() }
}

/** "December 21, 2026". Fixed to UTC so the prerendered HTML and the browser always agree */
export function formatDate(isoDate: string) {
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
