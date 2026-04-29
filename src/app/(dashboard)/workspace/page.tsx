import { WorkspaceSettings, MemberList, InviteForm } from '@/features/workspace/components'
import type { Workspace } from '@/features/workspace/types'

async function getWorkspace(): Promise<Workspace> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'}/api/workspace`, {
    cache: 'no-store',
  })
  if (!res.ok) throw new Error('워크스페이스 정보를 불러오지 못했습니다.')
  return res.json() as Promise<Workspace>
}

export default async function WorkspacePage() {
  const workspace = await getWorkspace()

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">워크스페이스</h1>

      <div className="space-y-6">
        <WorkspaceSettings workspace={workspace} />
        <InviteForm />
        <MemberList />
      </div>
    </div>
  )
}
