import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Workspace, WorkspaceMember, UpdateWorkspaceInput, InviteInput } from '@/features/workspace/types'

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return res.json() as Promise<T>
}

export function useWorkspace() {
  return useQuery<Workspace>({
    queryKey: ['workspace'],
    queryFn: () => fetchJson<Workspace>('/api/workspace'),
  })
}

export function useWorkspaceMembers() {
  return useQuery<WorkspaceMember[]>({
    queryKey: ['workspace', 'members'],
    queryFn: () => fetchJson<WorkspaceMember[]>('/api/workspace/members'),
  })
}

export function useUpdateWorkspace() {
  const queryClient = useQueryClient()

  return useMutation<Workspace, Error, UpdateWorkspaceInput>({
    mutationFn: async (input) => {
      const res = await fetch('/api/workspace', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
      return res.json() as Promise<Workspace>
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace'] })
    },
  })
}

export function useInviteMember() {
  const queryClient = useQueryClient()

  return useMutation<WorkspaceMember, Error, InviteInput>({
    mutationFn: async (input) => {
      const res = await fetch('/api/workspace/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (!res.ok) {
        const err = (await res.json()) as { error?: string }
        throw new Error(err.error ?? `Request failed: ${res.status}`)
      }
      return res.json() as Promise<WorkspaceMember>
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace', 'members'] })
    },
  })
}

export function useRemoveMember() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: async (memberId) => {
      const res = await fetch(`/api/workspace/members/${memberId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace', 'members'] })
    },
  })
}
