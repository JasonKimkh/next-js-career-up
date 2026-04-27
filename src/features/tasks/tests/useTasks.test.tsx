// Integration tests for tasks hooks
// Uses MSW to intercept fetch calls — tests React Query integration end-to-end.

import { describe, it, expect } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/tests/msw/server'
import { mockTasks } from '@/tests/msw/handlers'
import { createWrapper } from '@/tests/utils'
import { useTasks, useTask, useCreateTask, useDeleteTask } from '../hooks'

describe('useTasks', () => {
  it('fetches and returns the task list', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useTasks(), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toHaveLength(mockTasks.length)
    expect(result.current.data?.[0].title).toBe('로그인 페이지 구현')
  })

  it('sets isLoading true initially', () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useTasks(), { wrapper: Wrapper })

    expect(result.current.isLoading).toBe(true)
  })

  it('sets isError true when API returns 500', async () => {
    server.use(
      http.get('/api/tasks', () => new HttpResponse(null, { status: 500 }))
    )

    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useTasks(), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})

describe('useTask', () => {
  it('fetches a single task by id', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useTask('task-1'), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.id).toBe('task-1')
    expect(result.current.data?.title).toBe('로그인 페이지 구현')
  })

  it('is disabled when id is empty', () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useTask(''), { wrapper: Wrapper })

    expect(result.current.fetchStatus).toBe('idle')
  })
})

describe('useCreateTask', () => {
  it('posts a new task and returns it', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useCreateTask(), { wrapper: Wrapper })

    result.current.mutate({
      title: '새 태스크',
      priority: 'low',
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.title).toBe('새 태스크')
    expect(result.current.data?.id).toBe('task-new')
  })
})

describe('useDeleteTask', () => {
  it('deletes a task successfully', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useDeleteTask(), { wrapper: Wrapper })

    result.current.mutate('task-1')

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it('sets isError true when task not found', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useDeleteTask(), { wrapper: Wrapper })

    result.current.mutate('task-nonexistent')

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
