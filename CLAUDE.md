## Project: Task Collaboration Hub
A real-time collaborative task management app.
Core features: auth, multi-step forms, server state, WebSocket, perf, tests.

## Architecture
- Feature-based folder structure: `src/features/{auth,tasks,workspace}/`
- Each feature: `components/`, `hooks/`, `api/`, `types/`, `tests/`
- Shared: `src/components/ui/`, `src/lib/`, `src/hooks/`

## Testing Strategy
- Unit: custom hooks with renderHook + Vitest
- Component: Testing Library (user-event over fireEvent)
- Integration: React Query + MSW for API mocking
- Avoid testing implementation details

## Performance Rules
- Lists over 100 items must use virtualization (TanStack Virtual)
- Use dynamic imports for route-level code splitting
- Measure before optimizing (use React DevTools Profiler)

## Real-time Patterns
- WebSocket connection managed in a singleton service
- React Query `invalidateQueries` on WS events (not manual cache writes)
- SSE as fallback for read-only streams

## Auth Patterns  
- NextAuth.js for session management
- Middleware for route protection (not client-side redirects)
- Role checks: server component > API route > client fallback