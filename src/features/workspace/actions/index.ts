'use server'

import { z } from 'zod'
import type { WorkspaceSettingsState, InviteFormState } from '@/features/workspace/types'

const WorkspaceSettingsSchema = z.object({
  name: z.string().min(2, '워크스페이스 이름은 2자 이상이어야 합니다.').max(50),
  description: z.string().max(200, '설명은 200자 이하여야 합니다.').optional(),
})

export async function updateWorkspaceSettings(
  state: WorkspaceSettingsState | undefined,
  formData: FormData
): Promise<WorkspaceSettingsState> {
  const raw = {
    name: formData.get('name'),
    description: formData.get('description') || undefined,
  }

  const parsed = WorkspaceSettingsSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ''}/api/workspace`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    })
    if (!res.ok) throw new Error('서버 오류가 발생했습니다.')
    return { message: '설정이 저장되었습니다.' }
  } catch {
    return { errors: { general: ['설정 저장에 실패했습니다.'] } }
  }
}

const InviteSchema = z.object({
  email: z.string().email('유효한 이메일을 입력하세요.'),
  role: z.enum(['admin', 'member', 'guest']),
})

export async function inviteMember(
  state: InviteFormState | undefined,
  formData: FormData
): Promise<InviteFormState> {
  const raw = {
    email: formData.get('email'),
    role: formData.get('role'),
  }

  const parsed = InviteSchema.safeParse(raw)
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ''}/api/workspace/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    })
    if (res.status === 409) {
      return { errors: { email: ['이미 워크스페이스 멤버입니다.'] } }
    }
    if (!res.ok) throw new Error('서버 오류가 발생했습니다.')
    return { message: `${parsed.data.email}을(를) 초대했습니다.` }
  } catch {
    return { errors: { general: ['초대에 실패했습니다.'] } }
  }
}
