'use client'

import { UseFormReturn } from 'react-hook-form'
import { Badge } from '@/components/ui/Badge'
import type { TaskWizardData } from '@/features/tasks/types/schemas'

interface Props {
  form: UseFormReturn<TaskWizardData>
}

export function TaskFormStep3({ form }: Props) {
  const values = form.getValues()

  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
        Step 3 · 검토 및 확인
      </p>

      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-3">
        <Row label="제목">
          <span className="font-medium text-gray-900">{values.title}</span>
        </Row>

        {values.description && (
          <Row label="설명">
            <span className="text-gray-700 whitespace-pre-wrap">{values.description}</span>
          </Row>
        )}

        <Row label="우선순위">
          <Badge variant={values.priority} />
        </Row>

        {values.assigneeId && (
          <Row label="담당자">
            <span className="text-gray-700">{values.assigneeId}</span>
          </Row>
        )}

        {values.dueDate && (
          <Row label="마감일">
            <span className="text-gray-700">{values.dueDate}</span>
          </Row>
        )}
      </div>

      <p className="text-xs text-gray-500">
        위 내용으로 태스크를 생성합니다. 확인 후 제출하세요.
      </p>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-20 shrink-0 text-xs font-medium text-gray-500 pt-0.5">{label}</span>
      <div className="text-sm">{children}</div>
    </div>
  )
}
