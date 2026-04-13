'use client'

import { useActionState, useState } from 'react'
import { createTask } from '@/features/tasks/actions'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { TaskFormState } from '@/features/tasks/types'

export function CreateTaskForm() {
  const [open, setOpen] = useState(false)
  const [state, formAction, isPending] = useActionState<TaskFormState | undefined, FormData>(
    createTask,
    undefined
  )

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} size="sm">
        + 새 태스크
      </Button>
    )
  }

  return (
    <form
      action={async (formData: FormData) => {
        formAction(formData)
        if (!state?.errors) setOpen(false)
      }}
      className="rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-3"
    >
      <h3 className="text-sm font-semibold text-gray-800">새 태스크 만들기</h3>

      <Input
        id="title"
        name="title"
        label="제목"
        placeholder="태스크 제목을 입력하세요"
        required
        error={state?.errors?.title?.[0]}
      />

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium text-gray-700">
          설명
        </label>
        <textarea
          id="description"
          name="description"
          rows={2}
          placeholder="태스크 설명 (선택)"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
        />
        {state?.errors?.description && (
          <p className="text-xs text-red-600">{state.errors.description[0]}</p>
        )}
      </div>

      <div className="flex gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="priority" className="text-sm font-medium text-gray-700">
            우선순위
          </label>
          <select
            id="priority"
            name="priority"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="low">낮음</option>
            <option value="medium" defaultValue="medium">보통</option>
            <option value="high">높음</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="status" className="text-sm font-medium text-gray-700">
            상태
          </label>
          <select
            id="status"
            name="status"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="todo">TODO</option>
            <option value="in_progress">진행 중</option>
            <option value="done">완료</option>
          </select>
        </div>
      </div>

      {state?.errors?.general && (
        <p className="text-xs text-red-600">{state.errors.general[0]}</p>
      )}

      <div className="flex gap-2 pt-1">
        <Button type="submit" size="sm" loading={isPending}>
          만들기
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setOpen(false)}
        >
          취소
        </Button>
      </div>
    </form>
  )
}
