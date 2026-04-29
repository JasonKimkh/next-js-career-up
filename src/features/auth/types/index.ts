export type Role = 'admin' | 'member' | 'guest'

export interface User {
  id: string
  email: string
  name: string
  role: Role
}

export interface SessionPayload {
  userId: string
  role: Role
  expiresAt: Date
}

export interface AuthSession {
  userId: string
  role: Role
}

export interface LoginFormState {
  errors?: {
    email?: string[]
    password?: string[]
    general?: string[]
  }
  message?: string
}

export interface SignupFormState {
  errors?: {
    name?: string[]
    email?: string[]
    password?: string[]
    confirmPassword?: string[]
    general?: string[]
  }
  message?: string
}
