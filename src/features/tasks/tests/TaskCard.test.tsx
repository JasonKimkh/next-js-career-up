// Component tests for TaskCard
// Uses user-event for interactions per CLAUDE.md testing strategy.

import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '@/tests/msw/server'
import { renderWithQuery } from '@/tests/utils'
import { TaskCard } from '../components/TaskCard'
import type { Task } from '../types'

const mockTask: Task = {
  id: 'task-1',
  title: '로그인 페이지 구현',
  description: 'NextAuth.js를 활용한 로그인 플로우',
  status: 'in_progress',
  priority: 'high',
  assigneeId: 'user-1',
  workspaceId: 'ws-1',
  dueDate: '2026-05-01',
  createdAt: '2026-04-01T00:00:00.000Z',
  updatedAt: '2026-04-20T00:00:00.000Z',
}

const todoTask: Task = {
  ...mockTask,
  id: 'task-3',
  title: '단순 태스크',
  description: '',
  status: 'todo',
  priority: 'low',
}

describe('TaskCard', () => {
  it('renders task title as a link', () => {
    renderWithQuery(<TaskCard task={mockTask} />)

    const link = screen.getByRole('link', { name: '로그인 페이지 구현' })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/tasks/task-1')
  })

  it('renders task description', () => {
    renderWithQuery(<TaskCard task={mockTask} />)

    expect(screen.getByText('NextAuth.js를 활용한 로그인 플로우')).toBeInTheDocument()
  })

  it('does not render description when empty', () => {
    renderWithQuery(<TaskCard task={todoTask} />)

    expect(screen.queryByText('')).not.toBeInTheDocument()
  })

  it('renders status badge', () => {
    renderWithQuery(<TaskCard task={mockTask} />)

    expect(screen.getByText('진행 중')).toBeInTheDocument()
  })

  it('renders priority badge', () => {
    renderWithQuery(<TaskCard task={mockTask} />)

    expect(screen.getByText('높음')).toBeInTheDocument()
  })

  it('renders delete button with accessible label', () => {
    renderWithQuery(<TaskCard task={mockTask} />)

    expect(screen.getByRole('button', { name: '태스크 삭제' })).toBeInTheDocument()
  })

  it('calls DELETE API when delete button is clicked', async () => {
    const user = userEvent.setup()
    const deleteSpy = vi.fn()

    server.use(
      http.delete('/api/tasks/:id', ({ params }) => {
        deleteSpy(params.id)
        return new HttpResponse(null, { status: 204 })
      })
    )

    renderWithQuery(<TaskCard task={mockTask} />)

    await user.click(screen.getByRole('button', { name: '태스크 삭제' }))

    await waitFor(() => expect(deleteSpy).toHaveBeenCalledWith('task-1'))
  })

  it('disables delete button while deletion is pending', async () => {
    const user = userEvent.setup()

    // Slow response to keep the button in pending state
    server.use(
      http.delete('/api/tasks/:id', async () => {
        await new Promise((r) => setTimeout(r, 500))
        return new HttpResponse(null, { status: 204 })
      })
    )

    renderWithQuery(<TaskCard task={mockTask} />)

    const btn = screen.getByRole('button', { name: '태스크 삭제' })
    await user.click(btn)

    expect(btn).toBeDisabled()
  })
})
