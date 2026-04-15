import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import type { Task, CreateTaskInput, UpdateTaskInput } from '@/features/tasks/types'

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return res.json() as Promise<T>
}

// --- Queries ---

export function useTasks() {
  return useQuery<Task[]>({
    queryKey: ['tasks'],
    queryFn: () => fetchJson<Task[]>('/api/tasks'),
  })
}

export function useTask(id: string) {
  return useQuery<Task>({
    queryKey: ['tasks', id],
    queryFn: () => fetchJson<Task>(`/api/tasks/${id}`),
    enabled: Boolean(id),
  })
}

// --- Mutations ---

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation<Task, Error, CreateTaskInput>({
    mutationFn: async (input) => {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
      return res.json() as Promise<Task>
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation<Task, Error, { id: string; input: UpdateTaskInput }>({
    mutationFn: async ({ id, input }) => {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
      return res.json() as Promise<Task>
    },
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks', id] })
      const previous = queryClient.getQueryData<Task>(['tasks', id])
      if (previous) {
        queryClient.setQueryData<Task>(['tasks', id], { ...previous, ...input })
      }
      return { previous }
    },
    onError: (_err, { id }, context) => {
      const ctx = context as { previous?: Task } | undefined
      if (ctx?.previous) {
        queryClient.setQueryData(['tasks', id], ctx.previous)
      }
    },
    onSettled: (_data, _err, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] })
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`Request failed: ${res.status}`)
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['tasks', id] })
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export { useTaskForm } from './useTaskForm'
