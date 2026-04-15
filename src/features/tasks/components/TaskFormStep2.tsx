'use client'

import { UseFormReturn } from 'react-hook-form'
import { Input } from '@/components/ui/Input'
import type { TaskWizardData } from '@/features/tasks/types/schemas'

interface Props {
  form: UseFormReturn<TaskWizardData>
}

export function TaskFormStep2({ form }: Props) {
  const { register, formState: { errors } } = form

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
        Step 2 · 담당자 / 마감일
      </p>

      <Input
        id="assigneeId"
        label="담당자 ID"
        placeholder="담당자 ID 입력 (선택)"
        error={errors.assigneeId?.message}
        {...register('assigneeId')}
      />

      <div className="flex flex-col gap-1">
        <label htmlFor="dueDate" className="text-sm font-medium text-gray-700">
          마감일
        </label>
        <input
          id="dueDate"
          type="date"
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          {...register('dueDate')}
        />
        {errors.dueDate && (
          <p className="text-xs text-red-600">{errors.dueDate.message}</p>
        )}
      </div>
    </div>
  )
}
