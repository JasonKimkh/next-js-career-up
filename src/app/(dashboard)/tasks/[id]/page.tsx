// Task detail page — shows a single task by ID.
// Note: `params` is a Promise in Next.js 16 and must be awaited.
// Route: /tasks/[id]

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <div>{/* <TaskDetail id={id} /> */}</div>
}
