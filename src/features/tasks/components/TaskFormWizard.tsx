'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { useTaskForm } from '@/features/tasks/hooks/useTaskForm'
import { useCreateTask } from '@/features/tasks/hooks'
import { TaskFormStep1 } from './TaskFormStep1'
import { TaskFormStep2 } from './TaskFormStep2'
import { TaskFormStep3 } from './TaskFormStep3'

const STEP_LABELS = ['기본 정보', '담당자/마감일', '검토']

export function TaskFormWizard() {
  const [open, setOpen] = useState(false)
  const { form, currentStep, totalSteps, isFirstStep, isLastStep, goNext, goPrev, reset } =
    useTaskForm()
  const createTask = useCreateTask()

  function handleClose() {
    reset()
    setOpen(false)
  }

  async function handleSubmit() {
    const valid = await form.trigger()
    if (!valid) return

    const values = form.getValues()
    await createTask.mutateAsync({
      title: values.title,
      description: values.description,
      priority: values.priority,
      assigneeId: values.assigneeId || undefined,
      dueDate: values.dueDate || null,
    })

    handleClose()
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} size="sm">
        + 새 태스크 (멀티스텝)
      </Button>
    )
  }

  return (
    <div className="rounded-lg border border-blue-200 bg-white p-5 shadow-sm space-y-5">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">새 태스크 만들기</h3>
        <button
          type="button"
          onClick={handleClose}
          className="text-gray-400 hover:text-gray-600 text-lg leading-none"
        >
          ✕
        </button>
      </div>

      {/* 진행 표시줄 */}
      <div className="flex items-center gap-2">
        {STEP_LABELS.map((label, idx) => {
          const step = idx + 1
          const isCompleted = step < currentStep
          const isCurrent = step === currentStep
          return (
            <div key={step} className="flex items-center gap-2 flex-1">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={[
                    'flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold transition-colors',
                    isCompleted
                      ? 'bg-blue-600 text-white'
                      : isCurrent
                      ? 'border-2 border-blue-600 text-blue-600 bg-white'
                      : 'border-2 border-gray-300 text-gray-400 bg-white',
                  ].join(' ')}
                >
                  {isCompleted ? '✓' : step}
                </div>
                <span
                  className={`text-xs ${isCurrent ? 'text-blue-600 font-medium' : 'text-gray-400'}`}
                >
                  {label}
                </span>
              </div>
              {idx < STEP_LABELS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mb-4 transition-colors ${
                    isCompleted ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* 현재 스텝 컴포넌트 */}
      <div className="min-h-[180px]">
        {currentStep === 1 && <TaskFormStep1 form={form} />}
        {currentStep === 2 && <TaskFormStep2 form={form} />}
        {currentStep === 3 && <TaskFormStep3 form={form} />}
      </div>

      {/* 에러 메시지 */}
      {createTask.isError && (
        <p className="text-xs text-red-600">
          태스크 생성 중 오류가 발생했습니다. 다시 시도해주세요.
        </p>
      )}

      {/* 네비게이션 버튼 */}
      <div className="flex justify-between pt-1">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={isFirstStep ? handleClose : goPrev}
        >
          {isFirstStep ? '취소' : '이전'}
        </Button>

        {isLastStep ? (
          <Button
            type="button"
            size="sm"
            loading={createTask.isPending}
            onClick={handleSubmit}
          >
            태스크 생성
          </Button>
        ) : (
          <Button type="button" size="sm" onClick={goNext}>
            다음
          </Button>
        )}
      </div>
    </div>
  )
}
