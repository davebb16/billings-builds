import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'

import { createAppRouter } from './router'
import { initAnalytics } from '@/lib/analytics'
import './App.css'

const { router, queryClient } = createAppRouter()

// Dev only: kept out of the production bundle entirely
const RouterDevtools = import.meta.env.DEV
  ? lazy(() => import('@tanstack/router-devtools').then((m) => ({ default: m.TanStackRouterDevtools })))
  : () => null

initAnalytics()

// Pages are prerendered at build time (scripts/prerender.mjs). Load the route's code first so React
// swaps the static HTML for the live app in one step, then drop the prerendered head tags, which
// <HeadContent /> re-adds.
router.load().then(() => {
  document.querySelectorAll('[data-prerendered]').forEach((el) => el.remove())
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Suspense>
          <RouterDevtools router={router} />
        </Suspense>
      </QueryClientProvider>
    </StrictMode>,
  )
})
