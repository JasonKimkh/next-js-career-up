// Test utilities — shared wrappers used across test files.
// Wraps components with QueryClientProvider so hooks work in tests.

import { ReactNode } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Disable retries in tests so failures surface immediately
        retry: false,
        staleTime: 0,
      },
    },
  })
}

function createWrapper() {
  const queryClient = makeQueryClient()
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    )
  }
  return { Wrapper, queryClient }
}

export function renderWithQuery(
  ui: ReactNode,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  const { Wrapper, queryClient } = createWrapper()
  return {
    ...render(ui, { wrapper: Wrapper, ...options }),
    queryClient,
  }
}

export { createWrapper }
