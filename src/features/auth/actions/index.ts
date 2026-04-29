'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import { createSession, deleteSession } from '@/lib/session'
import type { LoginFormState, SignupFormState } from '@/features/auth/types'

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

const SignupSchema = z
  .object({
    name: z.string().min(2, '이름은 2자 이상이어야 합니다.'),
    email: z.string().email('유효한 이메일을 입력하세요.'),
    password: z.string().min(8, '비밀번호는 8자 이상이어야 합니다.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: '비밀번호가 일치하지 않습니다.',
    path: ['confirmPassword'],
  })

export async function signup(
  state: SignupFormState | undefined,
  formData: FormData
): Promise<SignupFormState> {
  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  }

  const parsed = SignupSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { email } = parsed.data

  // Placeholder uniqueness check — replace with real DB lookup
  if (email === 'admin@example.com') {
    return { errors: { email: ['이미 사용 중인 이메일입니다.'] } }
  }

  // Placeholder user creation — replace with real DB insert
  await createSession('user-new', 'member')
  redirect('/tasks')
}
