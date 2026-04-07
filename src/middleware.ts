// Middleware — runs before every matched request.
// Responsible for session-based route protection:
// redirects unauthenticated users away from (dashboard) routes to /login.
// Per Next.js 16 docs, middleware is the correct place for auth guards
// (not client-side redirects).

export { default } from './features/auth/middleware'

export const config = {
  matcher: [
    // Protect all dashboard routes; skip static assets and API routes.
    '/(dashboard)/:path*',
  ],
}
