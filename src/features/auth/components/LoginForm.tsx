'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { login } from '@/features/auth/actions'
import type { LoginFormState } from '@/features/auth/types'

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginFormState | undefined, FormData>(
    login,
    undefined
  )

  return (
    <form action={action} className="w-full max-w-sm space-y-4">
      <h1 className="text-2xl font-bold text-center">로그인</h1>

      {state?.errors?.general && (
        <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-600">
          {state.errors.general[0]}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          이메일
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {state?.errors?.email && (
          <p className="text-xs text-red-600">{state.errors.email[0]}</p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
          비밀번호
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {state?.errors?.password && (
          <p className="text-xs text-red-600">{state.errors.password[0]}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? '로그인 중...' : '로그인'}
      </button>

      <p className="text-center text-xs text-gray-500">
        테스트 계정: admin@example.com / password123
      </p>

      <p className="text-center text-sm text-gray-500">
        계정이 없으신가요?{' '}
        <Link href="/signup" className="text-blue-600 hover:underline">
          회원가입
        </Link>
      </p>
    </form>
  )
}
