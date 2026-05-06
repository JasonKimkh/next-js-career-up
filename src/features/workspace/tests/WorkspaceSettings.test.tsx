// Component tests for WorkspaceSettings
// Mocks server action — tests render and form field structure.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/react'
import type { Workspace } from '../types'

// Mock server action before component import
vi.mock('@/features/workspace/actions', () => ({
  updateWorkspaceSettings: vi.fn(),
  inviteMember: vi.fn(),
}))

import { updateWorkspaceSettings } from '@/features/workspace/actions'
import { WorkspaceSettings } from '../components/WorkspaceSettings'

const mockWorkspace: Workspace = {
  id: 'ws-1',
  name: '테스트 워크스페이스',
  description: '통합 테스트용 워크스페이스',
  ownerId: 'user-1',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-04-01T00:00:00.000Z',
}

describe('WorkspaceSettings', () => {
  beforeEach(() => {
    vi.mocked(updateWorkspaceSettings).mockResolvedValue({})
  })

  it('워크스페이스 이름을 input 기본값으로 렌더링한다', () => {
    render(<WorkspaceSettings workspace={mockWorkspace} />)

    const nameInput = screen.getByRole('textbox', { name: '이름' })
    expect(nameInput).toHaveValue('테스트 워크스페이스')
  })

  it('워크스페이스 설명을 textarea 기본값으로 렌더링한다', () => {
    render(<WorkspaceSettings workspace={mockWorkspace} />)

    const descTextarea = screen.getByRole('textbox', { name: '설명' })
    expect(descTextarea).toHaveValue('통합 테스트용 워크스페이스')
  })

  it('저장 버튼을 렌더링한다', () => {
    render(<WorkspaceSettings workspace={mockWorkspace} />)

    expect(screen.getByRole('button', { name: '저장' })).toBeInTheDocument()
  })

  it('폼 제출 시 updateWorkspaceSettings 액션을 호출한다', async () => {
    const user = userEvent.setup()

    render(<WorkspaceSettings workspace={mockWorkspace} />)

    await user.click(screen.getByRole('button', { name: '저장' }))

    await waitFor(() =>
      expect(updateWorkspaceSettings).toHaveBeenCalled()
    )
  })

  it('성공 상태일 때 성공 메시지를 표시한다', async () => {
    const user = userEvent.setup()

    vi.mocked(updateWorkspaceSettings).mockResolvedValue({
      message: '설정이 저장되었습니다.',
    })

    render(<WorkspaceSettings workspace={mockWorkspace} />)

    await user.click(screen.getByRole('button', { name: '저장' }))

    await waitFor(() =>
      expect(screen.getByText('설정이 저장되었습니다.')).toBeInTheDocument()
    )
  })

  it('이름 유효성 오류 시 에러 메시지를 표시한다', async () => {
    const user = userEvent.setup()

    vi.mocked(updateWorkspaceSettings).mockResolvedValue({
      errors: { name: ['워크스페이스 이름은 2자 이상이어야 합니다.'] },
    })

    render(<WorkspaceSettings workspace={mockWorkspace} />)

    await user.click(screen.getByRole('button', { name: '저장' }))

    await waitFor(() =>
      expect(
        screen.getByText('워크스페이스 이름은 2자 이상이어야 합니다.')
      ).toBeInTheDocument()
    )
  })

  it('일반 오류 시 에러 메시지를 표시한다', async () => {
    const user = userEvent.setup()

    vi.mocked(updateWorkspaceSettings).mockResolvedValue({
      errors: { general: ['설정 저장에 실패했습니다.'] },
    })

    render(<WorkspaceSettings workspace={mockWorkspace} />)

    await user.click(screen.getByRole('button', { name: '저장' }))

    await waitFor(() =>
      expect(screen.getByText('설정 저장에 실패했습니다.')).toBeInTheDocument()
    )
  })
})
