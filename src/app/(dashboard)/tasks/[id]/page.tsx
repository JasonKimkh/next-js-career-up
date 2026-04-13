import { TaskDetail } from '@/features/tasks/components'

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <TaskDetail id={id} />
    </div>
  )
}
