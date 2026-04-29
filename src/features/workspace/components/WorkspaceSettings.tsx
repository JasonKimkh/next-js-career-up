'use client'

import { useActionState, useEffect, useRef } from 'react'
import { updateWorkspaceSettings } from '@/features/workspace/actions'
import type { Workspace, WorkspaceSettingsState } from '@/features/workspace/types'

interface Props {
  workspace: Workspace
}

export function WorkspaceSettings({ workspace }: Props) {
  const [state, action, pending] = useActionState<WorkspaceSettingsState | undefined, FormData>(
    updateWorkspaceSettings,
    undefined
  )
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state?.message) {
      // Success — form keeps values, just shows message
    }
  }, [state])

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-6">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">워크스페이스 설정</h2>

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

      <form ref={formRef} action={action} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="ws-name" className="block text-sm font-medium text-gray-700">
            이름
          </label>
          <input
            id="ws-name"
            name="name"
            type="text"
            defaultValue={workspace.name}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {state?.errors?.name && (
            <p className="text-xs text-red-600">{state.errors.name[0]}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="ws-description" className="block text-sm font-medium text-gray-700">
            설명
          </label>
          <textarea
            id="ws-description"
            name="description"
            defaultValue={workspace.description}
            rows={3}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          {state?.errors?.description && (
            <p className="text-xs text-red-600">{state.errors.description[0]}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? '저장 중...' : '저장'}
        </button>
      </form>
    </section>
  )
}
