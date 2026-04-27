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

### Test Infrastructure
- **Runner**: Vitest + jsdom environment
- **Setup**: `src/tests/setup.ts` — MSW server lifecycle (beforeAll/afterEach/afterAll)
- **MSW**: `src/tests/msw/handlers.ts` — handlers for GET/POST/PATCH/DELETE `/api/tasks`
- **Utilities**: `src/tests/utils.tsx` — `renderWithQuery`, `createWrapper` (QueryClient isolation per test)

### Completed Test Files
| File | Type | Covers |
|---|---|---|
| `src/features/tasks/tests/useTaskForm.test.ts` | Unit | step navigation, per-step validation, reset |
| `src/features/tasks/tests/useTasks.test.tsx` | Integration | useTasks, useTask, useCreateTask, useDeleteTask |
| `src/features/tasks/tests/TaskCard.test.tsx` | Component | render, delete interaction, pending state |
| `src/features/realtime/tests/useWSStatus.test.ts` | Unit | status sync, unmount cleanup |

### Commands
```bash
npm test          # watch mode
npm run test:run  # single run (CI)
npm run test:ui   # Vitest UI
```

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