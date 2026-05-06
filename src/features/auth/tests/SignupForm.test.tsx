// Component tests for SignupForm
// signup server action is mocked so tests run without a real server.
// useActionState is exercised by simulating form submission via user-event.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/react'
import { SignupForm } from '../components/SignupForm'
import type { SignupFormState } from '../types'

// Mock the signup server action
const mockSignup = vi.fn()

vi.mock('@/features/auth/actions', () => ({
  signup: (...args: unknown[]) => mockSignup(...args),
}))

// useActionState returns [state, formAction, isPending]
// We control the returned state via mockSignup's resolved value.
const mockUseActionState = vi.fn()

vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>()
  return {
    ...actual,
    useActionState: (...args: unknown[]) => mockUseActionState(...args),
  }
})

function renderSignupForm() {
  return render(<SignupForm />)
}

describe('SignupForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders all input fields and submit button', () => {
    mockUseActionState.mockReturnValue([undefined, mockSignup, false])

    renderSignupForm()

    expect(screen.getByLabelText('이름')).toBeInTheDocument()
    expect(screen.getByLabelText('이메일')).toBeInTheDocument()
    expect(screen.getByLabelText('비밀번호')).toBeInTheDocument()
    expect(screen.getByLabelText('비밀번호 확인')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '회원가입' })).toBeInTheDocument()
  })

  it('renders link to login page', () => {
    mockUseActionState.mockReturnValue([undefined, mockSignup, false])

    renderSignupForm()

    const link = screen.getByRole('link', { name: '로그인' })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/login')
  })

  it('displays name validation error', () => {
    const state: SignupFormState = {
      errors: { name: ['이름은 2자 이상이어야 합니다.'] },
    }
    mockUseActionState.mockReturnValue([state, mockSignup, false])

    renderSignupForm()

    expect(screen.getByText('이름은 2자 이상이어야 합니다.')).toBeInTheDocument()
  })

  it('displays email validation error', () => {
    const state: SignupFormState = {
      errors: { email: ['유효한 이메일을 입력하세요.'] },
    }
    mockUseActionState.mockReturnValue([state, mockSignup, false])

    renderSignupForm()

    expect(screen.getByText('유효한 이메일을 입력하세요.')).toBeInTheDocument()
  })

  it('displays password validation error', () => {
    const state: SignupFormState = {
      errors: { password: ['비밀번호는 8자 이상이어야 합니다.'] },
    }
    mockUseActionState.mockReturnValue([state, mockSignup, false])

    renderSignupForm()

    expect(screen.getByText('비밀번호는 8자 이상이어야 합니다.')).toBeInTheDocument()
  })

  it('displays confirmPassword mismatch error', () => {
    const state: SignupFormState = {
      errors: { confirmPassword: ['비밀번호가 일치하지 않습니다.'] },
    }
    mockUseActionState.mockReturnValue([state, mockSignup, false])

    renderSignupForm()

    expect(screen.getByText('비밀번호가 일치하지 않습니다.')).toBeInTheDocument()
  })

  it('displays duplicate email server error', () => {
    const state: SignupFormState = {
      errors: { email: ['이미 사용 중인 이메일입니다.'] },
    }
    mockUseActionState.mockReturnValue([state, mockSignup, false])

    renderSignupForm()

    expect(screen.getByText('이미 사용 중인 이메일입니다.')).toBeInTheDocument()
  })

  it('displays general server error', () => {
    const state: SignupFormState = {
      errors: { general: ['서버 오류가 발생했습니다.'] },
    }
    mockUseActionState.mockReturnValue([state, mockSignup, false])

    renderSignupForm()

    expect(screen.getByText('서버 오류가 발생했습니다.')).toBeInTheDocument()
  })

  it('disables submit button and shows loading text while pending', () => {
    mockUseActionState.mockReturnValue([undefined, mockSignup, true])

    renderSignupForm()

    const button = screen.getByRole('button', { name: '가입 중...' })
    expect(button).toBeDisabled()
  })

  it('calls form action when submitted', async () => {
    const user = userEvent.setup()
    mockUseActionState.mockReturnValue([undefined, mockSignup, false])

    renderSignupForm()

    await user.type(screen.getByLabelText('이름'), '홍길동')
    await user.type(screen.getByLabelText('이메일'), 'hong@example.com')
    await user.type(screen.getByLabelText('비밀번호'), 'password123')
    await user.type(screen.getByLabelText('비밀번호 확인'), 'password123')
    await user.click(screen.getByRole('button', { name: '회원가입' }))

    await waitFor(() => expect(mockSignup).toHaveBeenCalled())
  })
})
