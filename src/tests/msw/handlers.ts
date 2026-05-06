import { http, HttpResponse } from 'msw'
import type { Task } from '@/features/tasks/types'
import type { Workspace, WorkspaceMember } from '@/features/workspace/types'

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

export const mockWorkspace: Workspace = {
  id: 'ws-1',
  name: '테스트 워크스페이스',
  description: '통합 테스트용 워크스페이스',
  ownerId: 'user-1',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-04-01T00:00:00.000Z',
}

export const mockMembers: WorkspaceMember[] = [
  {
    id: 'member-1',
    workspaceId: 'ws-1',
    userId: 'user-1',
    name: '김철수',
    email: 'chulsoo@example.com',
    role: 'owner',
    joinedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'member-2',
    workspaceId: 'ws-1',
    userId: 'user-2',
    name: '이영희',
    email: 'younghee@example.com',
    role: 'member',
    joinedAt: '2026-02-01T00:00:00.000Z',
  },
]

export const handlers = [
  // GET /api/workspace
  http.get('/api/workspace', () => {
    return HttpResponse.json(mockWorkspace)
  }),

  // PATCH /api/workspace
  http.patch('/api/workspace', async ({ request }) => {
    const body = await request.json() as Partial<Workspace>
    return HttpResponse.json({ ...mockWorkspace, ...body, updatedAt: new Date().toISOString() })
  }),

  // GET /api/workspace/members
  http.get('/api/workspace/members', () => {
    return HttpResponse.json(mockMembers)
  }),

  // POST /api/workspace/members
  http.post('/api/workspace/members', async ({ request }) => {
    const body = await request.json() as { email: string; role: WorkspaceMember['role'] }
    const newMember: WorkspaceMember = {
      id: 'member-new',
      workspaceId: 'ws-1',
      userId: 'user-new',
      name: body.email.split('@')[0],
      email: body.email,
      role: body.role,
      joinedAt: new Date().toISOString(),
    }
    return HttpResponse.json(newMember, { status: 201 })
  }),

  // DELETE /api/workspace/members/:memberId
  http.delete('/api/workspace/members/:memberId', ({ params }) => {
    const exists = mockMembers.some((m) => m.id === params.memberId)
    if (!exists) return new HttpResponse(null, { status: 404 })
    return new HttpResponse(null, { status: 204 })
  }),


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
