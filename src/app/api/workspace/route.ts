import { NextResponse } from 'next/server'
import type { Workspace, UpdateWorkspaceInput } from '@/features/workspace/types'

// In-memory store — replace with real DB
const workspace: Workspace = {
  id: 'ws-001',
  name: 'My Workspace',
  description: '팀 협업 공간입니다.',
  ownerId: 'user-001',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

export async function GET() {
  return NextResponse.json(workspace)
}

export async function PATCH(request: Request) {
  const body = (await request.json()) as UpdateWorkspaceInput

  if (body.name !== undefined) workspace.name = body.name
  if (body.description !== undefined) workspace.description = body.description
  workspace.updatedAt = new Date().toISOString()

  return NextResponse.json(workspace)
}
