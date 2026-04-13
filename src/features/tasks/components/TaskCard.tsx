'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import { useDeleteTask } from '@/features/tasks/hooks'
import type { Task } from '@/features/tasks/types'

interface TaskCardProps {
  task: Task
}

export function TaskCard({ task }: TaskCardProps) {
  const { mutate: deleteTask, isPending } = useDeleteTask()

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <Link
            href={`/tasks/${task.id}`}
            className="text-sm font-semibold text-gray-900 hover:text-blue-600 line-clamp-1"
          >
            {task.title}
          </Link>
          {task.description && (
            <p className="mt-1 text-xs text-gray-500 line-clamp-2">{task.description}</p>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          loading={isPending}
          onClick={() => deleteTask(task.id)}
          aria-label="태스크 삭제"
          className="shrink-0 text-gray-400 hover:text-red-600"
        >
          ✕
        </Button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Badge variant={task.status} />
        <Badge variant={task.priority} />
        <span className="ml-auto text-xs text-gray-400">{formatDate(task.updatedAt)}</span>
      </div>
    </div>
  )
}
