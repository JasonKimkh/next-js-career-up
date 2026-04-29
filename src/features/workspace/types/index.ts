export type WorkspaceRole = 'owner' | 'admin' | 'member' | 'guest'

export interface Workspace {
  id: string
  name: string
  description: string
  ownerId: string
  createdAt: string
  updatedAt: string
}

export interface WorkspaceMember {
  id: string
  workspaceId: string
  userId: string
  name: string
  email: string
  role: WorkspaceRole
  joinedAt: string
}

export interface InviteInput {
  email: string
  role: WorkspaceRole
}

export interface UpdateWorkspaceInput {
  name?: string
  description?: string
}

export interface WorkspaceSettingsState {
  errors?: {
    name?: string[]
    description?: string[]
    general?: string[]
  }
  message?: string
}

export interface InviteFormState {
  errors?: {
    email?: string[]
    role?: string[]
    general?: string[]
  }
  message?: string
}
