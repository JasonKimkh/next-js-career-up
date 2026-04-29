'use client'

import { useActionState, useRef, useEffect } from 'react'
import { inviteMember } from '@/features/workspace/actions'
import { useQueryClient } from '@tanstack/react-query'
import type { InviteFormState } from '@/features/workspace/types'

export function InviteForm() {
  const queryClient = useQueryClient()
  const formRef = useRef<HTMLFormElement>(null)
  const [state, action, pending] = useActionState<InviteFormState | undefined, FormData>(
    inviteMember,
    undefined
  )

  useEffect(() => {
    if (state?.message) {
      formRef.current?.reset()
      queryClient.invalidateQueries({ queryKey: ['workspace', 'members'] })
    }
  }, [state, queryClient])

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-6">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">멤버 초대</h2>

      {state?.message && (
        <p className="mb-4 rounded bg-green-50 px-3 py-2 text-sm text-green-700">
          {state.message}
        </p>
      )}
      {state?.errors?.general && (
        <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.errors.general[0]}
        </p>
      )}

      <form ref={formRef} action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1">
          <label htmlFor="invite-email" className="block text-sm font-medium text-gray-700">
            이메일
          </label>
          <input
            id="invite-email"
            name="email"
            type="email"
            placeholder="colleague@example.com"
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {state?.errors?.email && (
            <p className="text-xs text-red-600">{state.errors.email[0]}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="invite-role" className="block text-sm font-medium text-gray-700">
            역할
          </label>
          <select
            id="invite-role"
            name="role"
            defaultValue="member"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="admin">관리자</option>
            <option value="member">멤버</option>
            <option value="guest">게스트</option>
          </select>
          {state?.errors?.role && (
            <p className="text-xs text-red-600">{state.errors.role[0]}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? '초대 중...' : '초대'}
        </button>
      </form>
    </section>
  )
}
