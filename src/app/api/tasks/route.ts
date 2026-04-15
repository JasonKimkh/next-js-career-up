import { NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import { decrypt } from '@/lib/session'
import { getTasks, insertTask } from '@/lib/db'

async function getSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  if (!token) return null
  return decrypt(token)
}

export async function GET() {
  const session = await getSession()
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const tasks = getTasks()
  return Response.json(tasks)
}

export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const task = insertTask({
    title: body.title,
    description: body.description ?? '',
    status: body.status ?? 'todo',
    priority: body.priority ?? 'medium',
    assigneeId: body.assigneeId ?? session.userId,
    workspaceId: body.workspaceId ?? 'ws-001',
    dueDate: body.dueDate ?? null,
  })

  return Response.json(task, { status: 201 })
}
