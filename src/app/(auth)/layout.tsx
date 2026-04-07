// Auth layout — shared shell for unauthenticated pages (/login, /signup).
// Deliberately minimal: no sidebar, no nav. Centered card layout.

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-full items-center justify-center">
      {children}
    </main>
  )
}
