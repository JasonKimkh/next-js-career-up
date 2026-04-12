'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import { createSession, deleteSession } from '@/lib/session'
import type { LoginFormState } from '@/features/auth/types'

const LoginSchema = z.object({
  email: z.string().email('유효한 이메일을 입력하세요.'),
  password: z.string().min(6, '비밀번호는 6자 이상이어야 합니다.'),
})

export async function login(
  state: LoginFormState | undefined,
  formData: FormData
): Promise<LoginFormState> {
  const raw = {
    email: formData.get('email'),
    password: formData.get('password'),
  }

  const parsed = LoginSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { email, password } = parsed.data

  // Placeholder credential check — replace with real DB lookup
  if (email !== 'admin@example.com' || password !== 'password123') {
    return { errors: { general: ['이메일 또는 비밀번호가 올바르지 않습니다.'] } }
  }

  await createSession('user-001', 'admin')
  redirect('/tasks')
}

export async function logout(): Promise<void> {
  await deleteSession()
  redirect('/login')
}
