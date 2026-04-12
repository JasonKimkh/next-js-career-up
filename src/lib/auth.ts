import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { decrypt } from '@/lib/session'
import type { AuthSession, User } from '@/features/auth/types'

export const verifySession = cache(async (): Promise<AuthSession> => {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value

  if (!token) redirect('/login')

  const payload = await decrypt(token)
  if (!payload) redirect('/login')

  return { userId: payload.userId, role: payload.role }
})

// Placeholder: replace with real DB lookup when database is added
export const getUser = cache(async (): Promise<User | null> => {
  const session = await verifySession()

  return {
    id: session.userId,
    email: 'user@example.com',
    name: 'Demo User',
    role: session.role,
  }
})
