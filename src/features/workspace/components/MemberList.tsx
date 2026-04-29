'use client'

import { useWorkspaceMembers, useRemoveMember } from '@/features/workspace/hooks'
import type { WorkspaceMember } from '@/features/workspace/types'

const ROLE_LABELS: Record<WorkspaceMember['role'], string> = {
  owner: '소유자',
  admin: '관리자',
  member: '멤버',
  guest: '게스트',
}

export function MemberList() {
  const { data: members, isLoading } = useWorkspaceMembers()
  const removeMember = useRemoveMember()

  if (isLoading) {
    return <p className="text-sm text-gray-500">멤버 목록 로딩 중...</p>
  }

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-6">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        멤버 ({members?.length ?? 0}명)
      </h2>

      <ul className="divide-y divide-gray-100">
        {members?.map((member) => (
          <li key={member.id} className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">{member.name}</p>
              <p className="text-xs text-gray-500">{member.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                {ROLE_LABELS[member.role]}
              </span>
              {member.role !== 'owner' && (
                <button
                  onClick={() => removeMember.mutate(member.id)}
                  disabled={removeMember.isPending}
                  className="text-xs text-red-500 hover:text-red-700 disabled:opacity-50"
                >
                  제거
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
