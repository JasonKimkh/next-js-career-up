import { NextResponse } from 'next/server'
import type { WorkspaceMember, InviteInput } from '@/features/workspace/types'

// In-memory store — replace with real DB
const members: WorkspaceMember[] = [
  {
    id: 'member-001',
    workspaceId: 'ws-001',
    userId: 'user-001',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'owner',
    joinedAt: new Date().toISOString(),
  },
]

export async function GET() {
  return NextResponse.json(members)
}

export async function POST(request: Request) {
  const body = (await request.json()) as InviteInput

  const existing = members.find((m) => m.email === body.email)
  if (existing) {
    return NextResponse.json({ error: '이미 멤버입니다.' }, { status: 409 })
  }

  const newMember: WorkspaceMember = {
    id: `member-${Date.now()}`,
    workspaceId: 'ws-001',
    userId: `user-${Date.now()}`,
    name: body.email.split('@')[0],
    email: body.email,
    role: body.role,
    joinedAt: new Date().toISOString(),
  }

  members.push(newMember)
  return NextResponse.json(newMember, { status: 201 })
}
