// Runs after `vite build` (see the "build" script). Writes a static HTML file for every page so
// search engines and AI crawlers see the content without running JavaScript, plus sitemap.xml,
// llms.txt, and a 404 page. Vercel serves /about from about.html ("cleanUrls" in vercel.json) and
// 404.html for anything else.
//
// A new page must be added to `pages` below, or it won't be prerendered and will 404 when loaded
// directly. Published blog posts are added automatically.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')
const SITE = 'https://billingsbuilds.com'

const { render, services, posts } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href)
const template = await readFile(join(dist, 'index.html'), 'utf8')

// Pages in the sitemap. Change `lastmod` when a page's content changes (Google uses it to decide
// what to recrawl; it ignores changefreq and priority)
const pages = [
  { path: '/', lastmod: '2026-12-21' },
  { path: '/website-design', lastmod: '2026-12-21' },
  { path: '/ads', lastmod: '2026-12-21' },
  { path: '/seo-ai-search', lastmod: '2026-12-21' },
  { path: '/about', lastmod: '2026-12-21' },
  { path: '/services', lastmod: '2026-12-23' },
  { path: '/faq', lastmod: '2026-12-21' },
  { path: '/blog', lastmod: posts[0]?.updated ?? posts[0]?.date ?? '2026-12-21' },
  { path: '/start', lastmod: '2026-12-21' },
  ...posts.map((post) => ({ path: `/blog/${post.slug}`, lastmod: post.updated ?? post.date })),
]
// Prerendered but left out of the sitemap
const unlistedPaths = ['/privacy-policy', '/terms-of-service']
const paths = [...pages.map((page) => page.path), ...unlistedPaths]

// Font files the CSS asks for, so the browser can start downloading them with the HTML
const css = template.match(/href="(\/assets\/index-[^"]+\.css)"/)?.[1]
const cssText = css ? await readFile(join(dist, css), 'utf8') : ''
const fontPreloads = ['ClashDisplay', 'GeneralSans']
  .map((name) => cssText.match(new RegExp(`/assets/${name}-[^)"']+\\.woff2`))?.[0])
  .filter(Boolean)
  .map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`)
  .join('\n    ')

async function renderPage(path, extraHead = []) {
  const { body, head, status } = await render(path)
  // Mark prerendered head tags so main.tsx can remove them before React adds its own
  const markedHead = head.replace(/<(title|meta|link|script)(?=[\s>])/g, '<$1 data-prerendered')
  const html = template
    .replace('</head>', `    ${[fontPreloads, ...extraHead, markedHead].join('\n    ')}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  return { html, status }
}

function outputFile(path) {
  return path === '/' ? join(dist, 'index.html') : join(dist, `${path.slice(1)}.html`)
}

for (const path of paths) {
  const { html, status } = await renderPage(path)
  if (status !== 200) throw new Error(`Prerender: ${path} rendered with status ${status}`)
  const file = outputFile(path)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
  console.log(`prerendered ${path}`)
}

const notFound = await renderPage('/__not-found__', [
  '<title>Page not found | Billings Builds</title>',
  '<meta name="robots" content="noindex">',
])
await writeFile(join(dist, '404.html'), notFound.html)
console.log('prerendered 404.html')

// sitemap.xml (robots.txt points here)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(({ path, lastmod }) => `  <url>\n    <loc>${SITE}${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
  .join('\n')}
</urlset>
`
await writeFile(join(dist, 'sitemap.xml'), sitemap)
console.log(`wrote sitemap.xml (${pages.length} pages)`)

// llms.txt: a plain summary for AI tools (https://llmstxt.org)
const llms = `# Billings Builds

> Billings Builds builds premium websites for Kansas City home builders, remodelers, landscape and outdoor living companies, med spas, and other high-end service businesses. Based in Olathe, KS. We also run Google and Meta ads and handle SEO, Google Maps, and AI search.

Founded in 2026 by David Billings, who works directly on every project and meets clients in person across the Kansas City metro.

## Services

${services.map((service) => `- [${service.name}](${SITE}${service.path}): ${service.page.metaDescription}`).join('\n')}

## Company

- [About](${SITE}/about): Who we are and how we work
- [FAQ](${SITE}/faq): Common questions and starting prices
- [Start a project](${SITE}/start): Project inquiry form
${posts.length ? `\n## Blog\n\n${posts.map((post) => `- [${post.title}](${SITE}/blog/${post.slug}): ${post.description}`).join('\n')}\n` : ''}`
await writeFile(join(dist, 'llms.txt'), llms)
console.log('wrote llms.txt')

await rm(ssrDir, { recursive: true, force: true })
