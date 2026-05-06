// Component tests for MemberList
// Uses MSW + renderWithQuery — matches project integration testing pattern.

import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '@/tests/msw/server'
import { renderWithQuery } from '@/tests/utils'
import { MemberList } from '../components/MemberList'

describe('MemberList', () => {
  it('로딩 중에는 로딩 메시지를 표시한다', () => {
    server.use(
      http.get('/api/workspace/members', async () => {
        await new Promise((r) => setTimeout(r, 500))
        return HttpResponse.json([])
      })
    )

    renderWithQuery(<MemberList />)

    expect(screen.getByText('멤버 목록 로딩 중...')).toBeInTheDocument()
  })

  it('멤버 이름과 이메일을 렌더링한다', async () => {
    renderWithQuery(<MemberList />)

    await waitFor(() => expect(screen.getByText('김철수')).toBeInTheDocument())

    expect(screen.getByText('chulsoo@example.com')).toBeInTheDocument()
    expect(screen.getByText('이영희')).toBeInTheDocument()
    expect(screen.getByText('younghee@example.com')).toBeInTheDocument()
  })

  it('헤더에 멤버 수를 표시한다', async () => {
    renderWithQuery(<MemberList />)

    await waitFor(() => expect(screen.getByText('멤버 (2명)')).toBeInTheDocument())
  })

  it('역할을 한글 레이블로 표시한다', async () => {
    renderWithQuery(<MemberList />)

    await waitFor(() => {
      expect(screen.getByText('소유자')).toBeInTheDocument()
      expect(screen.getByText('멤버')).toBeInTheDocument()
    })
  })

  it('owner 역할 멤버에게는 제거 버튼이 없다', async () => {
    renderWithQuery(<MemberList />)

    await waitFor(() => expect(screen.getByText('김철수')).toBeInTheDocument())

    // owner 제외 1명만 제거 버튼 노출
    const removeButtons = screen.getAllByRole('button', { name: '제거' })
    expect(removeButtons).toHaveLength(1)
  })

  it('제거 버튼 클릭 시 올바른 memberId로 DELETE API를 호출한다', async () => {
    const user = userEvent.setup()
    const deleteSpy = vi.fn()

    server.use(
      http.delete('/api/workspace/members/:memberId', ({ params }) => {
        deleteSpy(params.memberId)
        return new HttpResponse(null, { status: 204 })
      })
    )

    renderWithQuery(<MemberList />)

    const removeBtn = await screen.findByRole('button', { name: '제거' })
    await user.click(removeBtn)

    await waitFor(() => expect(deleteSpy).toHaveBeenCalledWith('member-2'))
  })

  it('삭제 요청 진행 중에는 제거 버튼이 비활성화된다', async () => {
    const user = userEvent.setup()

    server.use(
      http.delete('/api/workspace/members/:memberId', async () => {
        await new Promise((r) => setTimeout(r, 500))
        return new HttpResponse(null, { status: 204 })
      })
    )

    renderWithQuery(<MemberList />)

    const removeBtn = await screen.findByRole('button', { name: '제거' })
    await user.click(removeBtn)

    expect(removeBtn).toBeDisabled()
  })
})
