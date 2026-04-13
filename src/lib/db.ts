// In-memory data store — placeholder until a real database is added.
// Persists within a single Node.js process (reset on server restart / HMR).

import type { Task } from '@/features/tasks/types'

let tasks: Task[] = [
  {
    id: 'task-001',
    title: 'Design system setup',
    description: 'Set up Tailwind design tokens and shared UI components.',
    status: 'done',
    priority: 'high',
    assigneeId: 'user-001',
    workspaceId: 'ws-001',
    createdAt: new Date('2026-04-01').toISOString(),
    updatedAt: new Date('2026-04-05').toISOString(),
  },
  {
    id: 'task-002',
    title: 'Implement auth flow',
    description: 'JWT session with login / logout and route protection.',
    status: 'done',
    priority: 'high',
    assigneeId: 'user-001',
    workspaceId: 'ws-001',
    createdAt: new Date('2026-04-06').toISOString(),
    updatedAt: new Date('2026-04-07').toISOString(),
  },
  {
    id: 'task-003',
    title: 'Build task CRUD API',
    description: 'Server Actions + API route handlers for tasks feature.',
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'user-001',
    workspaceId: 'ws-001',
    createdAt: new Date('2026-04-08').toISOString(),
    updatedAt: new Date('2026-04-13').toISOString(),
  },
  {
    id: 'task-004',
    title: 'Add multi-step task form',
    description: 'React Hook Form wizard with Zod validation per step.',
    status: 'todo',
    priority: 'medium',
    assigneeId: null,
    workspaceId: 'ws-001',
    createdAt: new Date('2026-04-09').toISOString(),
    updatedAt: new Date('2026-04-09').toISOString(),
  },
  {
    id: 'task-005',
    title: 'WebSocket realtime sync',
    description: 'Singleton WS service + React Query invalidation on events.',
    status: 'todo',
    priority: 'medium',
    assigneeId: null,
    workspaceId: 'ws-001',
    createdAt: new Date('2026-04-10').toISOString(),
    updatedAt: new Date('2026-04-10').toISOString(),
  },
]

let nextId = 6

// --- Task store helpers ---

export function getTasks(): Task[] {
  return [...tasks]
}

export function getTaskById(id: string): Task | undefined {
  return tasks.find((t) => t.id === id)
}

export function insertTask(input: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
  const now = new Date().toISOString()
  const task: Task = {
    id: `task-${String(nextId++).padStart(3, '0')}`,
    createdAt: now,
    updatedAt: now,
    ...input,
  }
  tasks.push(task)
  return task
}

export function patchTask(id: string, patch: Partial<Omit<Task, 'id' | 'createdAt'>>): Task | null {
  const idx = tasks.findIndex((t) => t.id === id)
  if (idx === -1) return null
  tasks[idx] = { ...tasks[idx], ...patch, updatedAt: new Date().toISOString() }
  return tasks[idx]
}

export function removeTask(id: string): boolean {
  const before = tasks.length
  tasks = tasks.filter((t) => t.id !== id)
  return tasks.length < before
}
