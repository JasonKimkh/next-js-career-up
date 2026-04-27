import { http, HttpResponse } from 'msw'
import type { Task } from '@/features/tasks/types'

export const mockTasks: Task[] = [
  {
    id: 'task-1',
    title: '로그인 페이지 구현',
    description: 'NextAuth.js를 활용한 로그인 플로우',
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'user-1',
    workspaceId: 'ws-1',
    dueDate: '2026-05-01',
    createdAt: '2026-04-01T00:00:00.000Z',
    updatedAt: '2026-04-20T00:00:00.000Z',
  },
  {
    id: 'task-2',
    title: 'API 라우트 테스트 작성',
    description: null as unknown as string,
    status: 'todo',
    priority: 'medium',
    assigneeId: null,
    workspaceId: 'ws-1',
    dueDate: null,
    createdAt: '2026-04-10T00:00:00.000Z',
    updatedAt: '2026-04-25T00:00:00.000Z',
  },
]

export const handlers = [
  // GET /api/tasks
  http.get('/api/tasks', () => {
    return HttpResponse.json(mockTasks)
  }),

  // GET /api/tasks/:id
  http.get('/api/tasks/:id', ({ params }) => {
    const task = mockTasks.find((t) => t.id === params.id)
    if (!task) return new HttpResponse(null, { status: 404 })
    return HttpResponse.json(task)
  }),

  // POST /api/tasks
  http.post('/api/tasks', async ({ request }) => {
    const body = await request.json() as Partial<Task>
    const created: Task = {
      id: 'task-new',
      title: body.title ?? '',
      description: body.description ?? '',
      status: body.status ?? 'todo',
      priority: body.priority ?? 'medium',
      assigneeId: body.assigneeId ?? null,
      workspaceId: body.workspaceId ?? 'ws-1',
      dueDate: body.dueDate ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    return HttpResponse.json(created, { status: 201 })
  }),

  // PATCH /api/tasks/:id
  http.patch('/api/tasks/:id', async ({ params, request }) => {
    const task = mockTasks.find((t) => t.id === params.id)
    if (!task) return new HttpResponse(null, { status: 404 })
    const body = await request.json() as Partial<Task>
    return HttpResponse.json({ ...task, ...body, updatedAt: new Date().toISOString() })
  }),

  // DELETE /api/tasks/:id
  http.delete('/api/tasks/:id', ({ params }) => {
    const exists = mockTasks.some((t) => t.id === params.id)
    if (!exists) return new HttpResponse(null, { status: 404 })
    return new HttpResponse(null, { status: 204 })
  }),
]
