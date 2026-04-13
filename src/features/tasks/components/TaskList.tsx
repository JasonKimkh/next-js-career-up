'use client'

import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useTasks } from '@/features/tasks/hooks'
import { TaskCard } from './TaskCard'
import { CreateTaskForm } from './CreateTaskForm'

const VIRTUALIZE_THRESHOLD = 100

export function TaskList() {
  const { data: tasks, isLoading, isError } = useTasks()
  const parentRef = useRef<HTMLDivElement>(null)

  const shouldVirtualize = (tasks?.length ?? 0) > VIRTUALIZE_THRESHOLD

  const rowVirtualizer = useVirtualizer({
    count: tasks?.length ?? 0,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 120,
    enabled: shouldVirtualize,
    overscan: 5,
  })

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-lg bg-gray-100" />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        태스크를 불러오는 중 오류가 발생했습니다.
      </div>
    )
  }

  if (!tasks || tasks.length === 0) {
    return (
      <div className="space-y-6">
        <CreateTaskForm />
        <div className="rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-400">
          태스크가 없습니다. 첫 번째 태스크를 만들어보세요.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <CreateTaskForm />

      {shouldVirtualize ? (
        // TanStack Virtual — 100개 초과 목록
        <div ref={parentRef} className="h-[600px] overflow-auto">
          <div
            style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualItem) => (
              <div
                key={virtualItem.key}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualItem.start}px)`,
                  paddingBottom: '12px',
                }}
              >
                <TaskCard task={tasks[virtualItem.index]} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  )
}
