// Component tests for InviteForm
// Mocks server action — tests render, form interaction, and state display.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithQuery } from '@/tests/utils'

// Mock server action before component import
vi.mock('@/features/workspace/actions', () => ({
  updateWorkspaceSettings: vi.fn(),
  inviteMember: vi.fn(),
}))

import { inviteMember } from '@/features/workspace/actions'
import { InviteForm } from '../components/InviteForm'

describe('InviteForm', () => {
  beforeEach(() => {
    vi.mocked(inviteMember).mockResolvedValue({})
  })

  it('이메일 입력 필드를 렌더링한다', () => {
    renderWithQuery(<InviteForm />)

    expect(screen.getByRole('textbox', { name: '이메일' })).toBeInTheDocument()
  })

  it('역할 선택 필드를 렌더링한다', () => {
    renderWithQuery(<InviteForm />)

    expect(screen.getByRole('combobox', { name: '역할' })).toBeInTheDocument()
  })

  it('초대 버튼을 렌더링한다', () => {
    renderWithQuery(<InviteForm />)

    expect(screen.getByRole('button', { name: '초대' })).toBeInTheDocument()
  })

  it('역할 선택 옵션으로 관리자/멤버/게스트가 있다', () => {
    renderWithQuery(<InviteForm />)

    const roleSelect = screen.getByRole('combobox', { name: '역할' })
    expect(roleSelect).toHaveDisplayValue('멤버')

    const options = screen.getAllByRole('option')
    const optionTexts = options.map((o) => o.textContent)
    expect(optionTexts).toContain('관리자')
    expect(optionTexts).toContain('멤버')
    expect(optionTexts).toContain('게스트')
  })

  it('이메일 입력 후 폼 제출 시 inviteMember 액션을 호출한다', async () => {
    const user = userEvent.setup()

    renderWithQuery(<InviteForm />)

    await user.type(
      screen.getByRole('textbox', { name: '이메일' }),
      'newuser@example.com'
    )
    await user.click(screen.getByRole('button', { name: '초대' }))

    await waitFor(() => expect(inviteMember).toHaveBeenCalled())
  })

  it('성공 후 성공 메시지를 표시한다', async () => {
    const user = userEvent.setup()

    vi.mocked(inviteMember).mockResolvedValue({
      message: 'newuser@example.com을(를) 초대했습니다.',
    })

    renderWithQuery(<InviteForm />)

    await user.type(
      screen.getByRole('textbox', { name: '이메일' }),
      'newuser@example.com'
    )
    await user.click(screen.getByRole('button', { name: '초대' }))

    await waitFor(() =>
      expect(
        screen.getByText('newuser@example.com을(를) 초대했습니다.')
      ).toBeInTheDocument()
    )
  })

  it('이메일 유효성 오류 시 에러 메시지를 표시한다', async () => {
    const user = userEvent.setup()

    vi.mocked(inviteMember).mockResolvedValue({
      errors: { email: ['유효한 이메일을 입력하세요.'] },
    })

    renderWithQuery(<InviteForm />)

    // 서버 측 이메일 오류를 확인하기 위해 유효한 형식의 이메일 입력 후 제출
    await user.type(screen.getByRole('textbox', { name: '이메일' }), 'test@example.com')
    await user.click(screen.getByRole('button', { name: '초대' }))

    await waitFor(() =>
      expect(screen.getByText('유효한 이메일을 입력하세요.')).toBeInTheDocument()
    )
  })

  it('일반 오류 시 에러 메시지를 표시한다', async () => {
    const user = userEvent.setup()

    vi.mocked(inviteMember).mockResolvedValue({
      errors: { general: ['초대에 실패했습니다.'] },
    })

    renderWithQuery(<InviteForm />)

    await user.type(
      screen.getByRole('textbox', { name: '이메일' }),
      'test@example.com'
    )
    await user.click(screen.getByRole('button', { name: '초대' }))

    await waitFor(() =>
      expect(screen.getByText('초대에 실패했습니다.')).toBeInTheDocument()
    )
  })
})
