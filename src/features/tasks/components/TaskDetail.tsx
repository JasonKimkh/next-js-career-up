'use client'

import { useActionState } from 'react'
import { useRouter } from 'next/navigation'
import { useTask, useDeleteTask } from '@/features/tasks/hooks'
import { updateTask } from '@/features/tasks/actions'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatDate } from '@/lib/utils'
import type { TaskFormState } from '@/features/tasks/types'

interface TaskDetailProps {
  id: string
}

export function TaskDetail({ id }: TaskDetailProps) {
  const router = useRouter()
  const { data: task, isLoading, isError } = useTask(id)
  const { mutate: deleteTask, isPending: isDeleting } = useDeleteTask()

  const boundUpdateTask = updateTask.bind(null, id)
  const [state, formAction, isPending] = useActionState<TaskFormState | undefined, FormData>(
    boundUpdateTask,
    undefined
  )

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
      </div>
    )
  }

  if (isError || !task) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        태스크를 찾을 수 없습니다.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="text-sm text-gray-500 hover:text-gray-800"
          >
            ← 목록으로
          </button>
        </div>
        <Button
          variant="danger"
          size="sm"
          loading={isDeleting}
          onClick={() => {
            deleteTask(id, {
              onSuccess: () => router.push('/tasks'),
            })
          }}
        >
          삭제
        </Button>
      </div>

      {/* Read view */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant={task.status} />
          <Badge variant={task.priority} />
          <span className="ml-auto text-xs text-gray-400">
            업데이트: {formatDate(task.updatedAt)}
          </span>
        </div>
        <h1 className="text-xl font-bold text-gray-900">{task.title}</h1>
        {task.description && (
          <p className="text-sm text-gray-600 whitespace-pre-wrap">{task.description}</p>
        )}
        <p className="text-xs text-gray-400">생성: {formatDate(task.createdAt)}</p>
      </div>

      {/* Edit form */}
      <details className="group">
        <summary className="cursor-pointer text-sm font-medium text-blue-600 hover:text-blue-800 list-none">
          수정하기 ▾
        </summary>

        <form action={formAction} className="mt-4 rounded-lg border border-gray-200 p-4 space-y-3">
          <Input
            id="edit-title"
            name="title"
            label="제목"
            defaultValue={task.title}
            error={state?.errors?.title?.[0]}
          />

          <div className="flex flex-col gap-1">
            <label htmlFor="edit-description" className="text-sm font-medium text-gray-700">
              설명
            </label>
            <textarea
              id="edit-description"
              name="description"
              rows={3}
              defaultValue={task.description}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
            />
          </div>

          <div className="flex gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="edit-status" className="text-sm font-medium text-gray-700">상태</label>
              <select
                id="edit-status"
                name="status"
                defaultValue={task.status}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="todo">TODO</option>
                <option value="in_progress">진행 중</option>
                <option value="done">완료</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="edit-priority" className="text-sm font-medium text-gray-700">우선순위</label>
              <select
                id="edit-priority"
                name="priority"
                defaultValue={task.priority}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="low">낮음</option>
                <option value="medium">보통</option>
                <option value="high">높음</option>
              </select>
            </div>
          </div>

          {state?.errors?.general && (
            <p className="text-xs text-red-600">{state.errors.general[0]}</p>
          )}
          {state?.message && (
            <p className="text-xs text-green-600">{state.message}</p>
          )}

          <Button type="submit" size="sm" loading={isPending}>
            저장
          </Button>
        </form>
      </details>
    </div>
  )
}
