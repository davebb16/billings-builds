import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import tsconfigPaths from 'vite-tsconfig-paths'
import { marked } from 'marked'
import { readFile } from 'node:fs/promises'
import { basename } from 'node:path'
import path from 'path'
import { PROMO, PROMO_DISMISS_KEY, PROMO_END_MS } from './src/lib/promo'

/**
 * Blog posts: turns `src/content/blog/<slug>.md` into a module at build time, so visitors download
 * plain HTML and no Markdown parser.
 *   `post.md`       → `export const meta = {...}; export const html = '...'`
 *   `post.md?meta`  → `export const meta = {...}` only (the blog list and footer use this)
 * Frontmatter: title, description, date (YYYY-MM-DD), optional updated (YYYY-MM-DD), optional draft: true.
 */
function blogPosts(): Plugin {
  let production = false
  return {
    name: 'blog-posts',
    enforce: 'pre',
    configResolved(config) {
      production = config.command === 'build'
    },
    async load(id) {
      const [file, query] = id.split('?')
      if (!file.endsWith('.md') || !file.includes('/src/content/blog/')) return null

      const source = await readFile(file, 'utf8')
      const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
      if (!match) throw new Error(`${file}: missing frontmatter (--- title/description/date ---)`)

      const fields: Record<string, string> = {}
      for (const line of match[1].split('\n')) {
        const field = line.match(/^(\w+):\s*(.*)$/)
        if (field) fields[field[1]] = field[2].trim().replace(/^(['"])(.*)\1$/, '$2')
      }
      for (const key of ['title', 'description', 'date']) {
        if (!fields[key]) throw new Error(`${file}: frontmatter needs "${key}"`)
      }
      for (const key of ['date', 'updated']) {
        if (fields[key] && !/^\d{4}-\d{2}-\d{2}$/.test(fields[key])) {
          throw new Error(`${file}: "${key}" must look like 2026-12-21`)
        }
      }

      const body = match[2]
      const meta = {
        slug: basename(file, '.md'),
        title: fields.title,
        description: fields.description,
        date: fields.date,
        updated: fields.updated || undefined,
        draft: fields.draft === 'true',
        readingMinutes: Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 225)),
      }

      if (query === 'meta') return `export const meta = ${JSON.stringify(meta)}`
      // Drafts never ship their text in a production build, not even in an unlinked file
      const html = meta.draft && production ? '' : await marked.parse(body)
      return `export const meta = ${JSON.stringify(meta)}\nexport const html = ${JSON.stringify(html)}`
    },
  }
}

/**
 * Offer bar: a tiny inline script in <head> (so in every prerendered page) that marks <html> before
 * the first paint when the visitor dismissed the offer or it has ended. CSS in App.css then hides
 * the bar and closes its gap, so it never flashes. Nothing is added once PROMO.active is false.
 */
function promoHeadScript(): Plugin {
  return {
    name: 'promo-head-script',
    transformIndexHtml() {
      if (!PROMO.active) return []
      const code =
        `try{var d=document.documentElement;` +
        `if(Date.now()>=${PROMO_END_MS})d.setAttribute('data-promo-expired','');` +
        `if(localStorage.getItem(${JSON.stringify(PROMO_DISMISS_KEY)}))d.setAttribute('data-promo-dismissed','')}catch(e){}`
      return [{ tag: 'script', children: code, injectTo: 'head-prepend' }]
    },
  }
}

export default defineConfig({
  // Copyright year in the footer. Set once per build, so the prerendered HTML and the browser agree
  define: {
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
  plugins: [
    blogPosts(),
    promoHeadScript(),
    tailwindcss(),
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    tsconfigPaths(),
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
