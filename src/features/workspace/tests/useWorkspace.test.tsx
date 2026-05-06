// Integration tests for workspace hooks
// Uses MSW to intercept fetch calls — tests React Query integration end-to-end.

import { describe, it, expect } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/tests/msw/server'
import { mockWorkspace, mockMembers } from '@/tests/msw/handlers'
import { createWrapper } from '@/tests/utils'
import {
  useWorkspace,
  useWorkspaceMembers,
  useUpdateWorkspace,
  useInviteMember,
  useRemoveMember,
} from '../hooks'

describe('useWorkspace', () => {
  it('워크스페이스 정보를 가져온다', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useWorkspace(), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.id).toBe('ws-1')
    expect(result.current.data?.name).toBe('테스트 워크스페이스')
  })

  it('초기에는 isLoading이 true이다', () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useWorkspace(), { wrapper: Wrapper })

    expect(result.current.isLoading).toBe(true)
  })

  it('API가 500을 반환하면 isError가 true이다', async () => {
    server.use(
      http.get('/api/workspace', () => new HttpResponse(null, { status: 500 }))
    )

    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useWorkspace(), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})

describe('useWorkspaceMembers', () => {
  it('멤버 목록을 가져온다', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useWorkspaceMembers(), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toHaveLength(mockMembers.length)
    expect(result.current.data?.[0].email).toBe('chulsoo@example.com')
  })

  it('API 오류 시 isError가 true이다', async () => {
    server.use(
      http.get('/api/workspace/members', () => new HttpResponse(null, { status: 500 }))
    )

    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useWorkspaceMembers(), { wrapper: Wrapper })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})

describe('useUpdateWorkspace', () => {
  it('워크스페이스 이름을 수정하고 업데이트된 데이터를 반환한다', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useUpdateWorkspace(), { wrapper: Wrapper })

    result.current.mutate({ name: '새 워크스페이스 이름' })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.name).toBe('새 워크스페이스 이름')
  })

  it('API 오류 시 isError가 true이다', async () => {
    server.use(
      http.patch('/api/workspace', () => new HttpResponse(null, { status: 500 }))
    )

    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useUpdateWorkspace(), { wrapper: Wrapper })

    result.current.mutate({ name: '실패할 이름' })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})

describe('useInviteMember', () => {
  it('새 멤버를 초대하고 반환한다', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useInviteMember(), { wrapper: Wrapper })

    result.current.mutate({ email: 'newuser@example.com', role: 'member' })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data?.email).toBe('newuser@example.com')
    expect(result.current.data?.role).toBe('member')
    expect(result.current.data?.id).toBe('member-new')
  })

  it('API 오류 시 에러 메시지를 포함한 isError가 true이다', async () => {
    server.use(
      http.post('/api/workspace/members', () =>
        HttpResponse.json({ error: '이미 존재하는 멤버입니다.' }, { status: 409 })
      )
    )

    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useInviteMember(), { wrapper: Wrapper })

    result.current.mutate({ email: 'existing@example.com', role: 'guest' })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error?.message).toBe('이미 존재하는 멤버입니다.')
  })
})

describe('useRemoveMember', () => {
  it('멤버를 성공적으로 제거한다', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useRemoveMember(), { wrapper: Wrapper })

    result.current.mutate('member-2')

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it('존재하지 않는 멤버 제거 시 isError가 true이다', async () => {
    const { Wrapper } = createWrapper()
    const { result } = renderHook(() => useRemoveMember(), { wrapper: Wrapper })

    result.current.mutate('member-nonexistent')

    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
