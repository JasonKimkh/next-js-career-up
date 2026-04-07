// Error boundary for /tasks — caught by Next.js when the page throws.
// Must be a Client Component (uses reset callback from React error boundary).

'use client'

export default function TasksError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div>
      <p>Something went wrong loading tasks.</p>
      <button onClick={reset}>Try again</button>
    </div>
  )
}
