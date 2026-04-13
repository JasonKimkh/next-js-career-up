import { TaskList } from '@/features/tasks/components'

export default async function TasksPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">태스크</h1>
      <TaskList />
    </div>
  )
}
