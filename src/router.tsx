import { createRouter, type RouterHistory } from '@tanstack/react-router'
import { QueryClient } from '@tanstack/react-query'
import { routeTree } from './routeTree.gen'
import { NotFound } from '@/components/NotFound'

/** One router setup shared by the browser (main.tsx) and the build-time prerender (entry-server.tsx) */
export function createAppRouter(history?: RouterHistory) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 10,
        gcTime: 1000 * 60 * 5,
      },
    },
  })

  const router = createRouter({
    routeTree,
    history,
    defaultPreload: 'intent',
    defaultNotFoundComponent: NotFound,
    // New pages open at the top; Back/Forward return to where you were. Hash links (#services) still jump to their section
    scrollRestoration: true,
    context: { queryClient },
  })

  return { router, queryClient }
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>['router']
  }
}
