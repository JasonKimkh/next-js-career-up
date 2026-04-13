import { cn } from '@/lib/utils'
import type { TaskStatus, TaskPriority } from '@/features/tasks/types'

type BadgeVariant = TaskStatus | TaskPriority

const variantClasses: Record<BadgeVariant, string> = {
  // Status
  todo: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-blue-100 text-blue-700',
  done: 'bg-green-100 text-green-700',
  // Priority
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
}

const variantLabels: Record<BadgeVariant, string> = {
  todo: 'TODO',
  in_progress: '진행 중',
  done: '완료',
  low: '낮음',
  medium: '보통',
  high: '높음',
}

interface BadgeProps {
  variant: BadgeVariant
  className?: string
}

export function Badge({ variant, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantClasses[variant],
        className
      )}
    >
      {variantLabels[variant]}
    </span>
  )
}
