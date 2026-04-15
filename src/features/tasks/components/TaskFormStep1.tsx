'use client'

import { UseFormReturn } from 'react-hook-form'
import { Input } from '@/components/ui/Input'
import type { TaskWizardData } from '@/features/tasks/types/schemas'

interface Props {
  form: UseFormReturn<TaskWizardData>
}

export function TaskFormStep1({ form }: Props) {
  const { register, formState: { errors } } = form

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
        Step 1 · 기본 정보
      </p>

      <Input
        id="title"
        label="제목"
        placeholder="태스크 제목을 입력하세요"
        required
        error={errors.title?.message}
        {...register('title')}
      />

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium text-gray-700">
          설명
        </label>
        <textarea
          id="description"
          rows={3}
          placeholder="태스크 설명 (선택)"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
          {...register('description')}
        />
        {errors.description && (
          <p className="text-xs text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="priority" className="text-sm font-medium text-gray-700">
          우선순위
        </label>
        <select
          id="priority"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          {...register('priority')}
        >
          <option value="low">낮음</option>
          <option value="medium">보통</option>
          <option value="high">높음</option>
        </select>
        {errors.priority && (
          <p className="text-xs text-red-600">{errors.priority.message}</p>
        )}
      </div>
    </div>
  )
}
