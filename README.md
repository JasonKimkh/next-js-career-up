# Task Collaboration Hub

A real-time collaborative task management app built with Next.js.

## Getting Started

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Auth**: NextAuth.js (jose)
- **Server State**: TanStack Query v5
- **Forms**: React Hook Form + Zod
- **Realtime**: WebSocket (singleton service)
- **Performance**: TanStack Virtual (lists > 100 items)
- **Styling**: Tailwind CSS v4

## Testing

### Commands

```bash
npm test          # watch mode
npm run test:run  # single run (CI)
npm run test:ui   # Vitest UI
```

### Stack

- **Runner**: Vitest + jsdom
- **Components**: Testing Library (`user-event` over `fireEvent`)
- **API Mocking**: MSW v2

### Test Files

| File | Type | Covers |
|---|---|---|
| `src/features/tasks/tests/useTaskForm.test.ts` | Unit | step navigation, per-step validation, reset |
| `src/features/tasks/tests/useTasks.test.tsx` | Integration | useTasks, useTask, useCreateTask, useDeleteTask |
| `src/features/tasks/tests/TaskCard.test.tsx` | Component | render, delete interaction, pending state |
| `src/features/realtime/tests/useWSStatus.test.ts` | Unit | status sync, unmount cleanup |

### Shared Utilities (`src/tests/`)

- `setup.ts` — MSW server lifecycle (beforeAll / afterEach / afterAll)
- `msw/handlers.ts` — default handlers for `GET/POST/PATCH/DELETE /api/tasks`
- `msw/server.ts` — MSW node server
- `utils.tsx` — `renderWithQuery`, `createWrapper` (isolated QueryClient per test)

## Project Structure

```
src/
├── app/                  # Next.js App Router pages & API routes
│   ├── (auth)/           # /login, /signup
│   └── (dashboard)/      # /tasks, /workspace
├── features/
│   ├── auth/             # NextAuth, LoginForm, session
│   ├── tasks/            # CRUD, multi-step form, React Query hooks
│   └── realtime/         # WebSocket service, hooks, components
├── components/ui/        # Button, Input, Badge
├── lib/                  # db, auth, query-client, utils
└── tests/                # shared test infrastructure
```
