// Runs after `vite build` (see the "build" script). Writes a static HTML file for every page so
// search engines and AI crawlers see the content without running JavaScript, plus llms.txt.
//
// Pages come from public/sitemap.xml, plus the legal pages and a 404 page. Vercel serves
// /about from about.html ("cleanUrls" in vercel.json) and 404.html for anything else.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')
const SITE = 'https://billingsbuilds.com'

const { render, services } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href)
const template = await readFile(join(dist, 'index.html'), 'utf8')

const sitemap = await readFile(join(root, 'public', 'sitemap.xml'), 'utf8')
const sitemapPaths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname)
const paths = [...new Set([...sitemapPaths, '/privacy-policy', '/terms-of-service'])]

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

// llms.txt: a plain summary for AI tools (https://llmstxt.org)
const llms = `# Billings Builds

> Billings Builds is a digital marketing agency based in Kansas City that builds websites, optimizes businesses for Google and AI search (GEO), and runs Google and Meta ads. We work with businesses that sell higher-value services, like HVAC companies, across the United States.

Founded in 2026 by David Billings, who works directly on every project. Every engagement starts with a free audit of how the business shows up online.

## Services

${services
  .map((service) => `- [${service.title}](${SITE}/services/${service.slug}): ${service.page.metaDescription}`)
  .join('\n')}

## Company

- [About Us](${SITE}/about): Who we are and how we work
- [Free audit](${SITE}/free-audit): Request a free audit of your website, search visibility, and ads
- [Contact](${SITE}/contact): Phone, email, and a message form
`
await writeFile(join(dist, 'llms.txt'), llms)
console.log('wrote llms.txt')

await rm(ssrDir, { recursive: true, force: true })
