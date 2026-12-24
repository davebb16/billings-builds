import { StrictMode, lazy, Suspense } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { HeadContent, RouterContextProvider, RouterProvider } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'

import { createAppRouter } from './router'
import { initAnalytics } from '@/lib/analytics'
import { initReveal } from '@/lib/reveal'
import './App.css'

const { router, queryClient } = createAppRouter()

// Dev only: kept out of the production bundle entirely
const RouterDevtools = import.meta.env.DEV
  ? lazy(() => import('@tanstack/router-devtools').then((m) => ({ default: m.TanStackRouterDevtools })))
  : null

initAnalytics()

const app = (
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      {RouterDevtools && (
        <Suspense>
          <RouterDevtools router={router} />
        </Suspense>
      )}
    </QueryClientProvider>
  </StrictMode>
)

// Title, meta tags, canonical, and JSON-LD live in their own small root (React moves the tags into
// <head>), so the page itself can hydrate without them
function renderHead() {
  document.querySelectorAll('[data-prerendered]').forEach((el) => el.remove())
  const container = document.createElement('div')
  container.hidden = true
  document.body.appendChild(container)
  createRoot(container).render(
    <RouterContextProvider router={router}>
      <HeadContent />
    </RouterContextProvider>,
  )
}

// Production pages are prerendered at build time (scripts/prerender.mjs). Load the route's code first,
// then hydrate: React takes over the HTML that's already on screen instead of redrawing it, which keeps
// the first paint (and Largest Contentful Paint) from the HTML.
router.load().then(() => {
  const container = document.getElementById('root')!
  if (container.hasChildNodes()) {
    // Tells the router this render matches server output, so it renders the same structure and
    // doesn't load the route a second time
    router.ssr = { manifest: undefined }
    hydrateRoot(container, app, {
      onRecoverableError: (error) => console.error('[hydrate]', error),
    })
  } else {
    createRoot(container).render(app)
  }
  renderHead()
  initReveal()
})
