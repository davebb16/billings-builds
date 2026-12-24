// Build-time only: renders each page to static HTML (scripts/prerender.mjs) so search engines
// and AI crawlers that don't run JavaScript still see the full content.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { createMemoryHistory, HeadContent, RouterContextProvider, RouterProvider } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { createAppRouter } from './router'

export { services } from '@/lib/services'
export { posts } from '@/lib/blog'

export async function render(url: string) {
  const { router, queryClient } = createAppRouter(createMemoryHistory({ initialEntries: [url] }))
  await router.load()

  const body = renderToString(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  )
  const head = renderToString(
    <RouterContextProvider router={router}>
      <HeadContent />
    </RouterContextProvider>,
  )

  return { body, head, status: router.state.statusCode }
}
