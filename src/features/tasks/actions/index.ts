'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { verifySession } from '@/lib/auth'
import { getTasks, getTaskById, insertTask, patchTask, removeTask } from '@/lib/db'
import type { Task, TaskFormState } from '@/features/tasks/types'

const CreateTaskSchema = z.object({
  title: z.string().min(1, '제목을 입력하세요.').max(100, '제목은 100자 이하여야 합니다.'),
  description: z.string().max(500, '설명은 500자 이하여야 합니다.').optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
})

const UpdateTaskSchema = z.object({
  title: z.string().min(1, '제목을 입력하세요.').max(100).optional(),
  description: z.string().max(500).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
})

export async function createTask(
  state: TaskFormState | undefined,
  formData: FormData
): Promise<TaskFormState> {
  const session = await verifySession()

  const raw = {
    title: formData.get('title'),
    description: formData.get('description') || undefined,
    priority: formData.get('priority') || undefined,
    status: formData.get('status') || undefined,
  }

  const parsed = CreateTaskSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  insertTask({
    title: parsed.data.title,
    description: parsed.data.description ?? '',
    status: parsed.data.status ?? 'todo',
    priority: parsed.data.priority ?? 'medium',
    assigneeId: session.userId,
    workspaceId: 'ws-001',
  })

  revalidatePath('/tasks')
  return { message: '태스크가 생성되었습니다.' }
}

export async function updateTask(
  id: string,
  state: TaskFormState | undefined,
  formData: FormData
): Promise<TaskFormState> {
  await verifySession()

  const existing = getTaskById(id)
  if (!existing) return { errors: { general: ['태스크를 찾을 수 없습니다.'] } }

  const raw = {
    title: formData.get('title') || undefined,
    description: formData.get('description') || undefined,
    priority: formData.get('priority') || undefined,
    status: formData.get('status') || undefined,
  }

  const parsed = UpdateTaskSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  patchTask(id, parsed.data)
  revalidatePath('/tasks')
  revalidatePath(`/tasks/${id}`)
  return { message: '태스크가 수정되었습니다.' }
}

export async function deleteTask(id: string): Promise<{ success: boolean; error?: string }> {
  await verifySession()

  const deleted = removeTask(id)
  if (!deleted) return { success: false, error: '태스크를 찾을 수 없습니다.' }

  revalidatePath('/tasks')
  return { success: true }
}

export async function getTaskByIdAction(id: string): Promise<Task | null> {
  await verifySession()
  return getTaskById(id) ?? null
}

export async function getTasksAction(): Promise<Task[]> {
  await verifySession()
  return getTasks()
}
