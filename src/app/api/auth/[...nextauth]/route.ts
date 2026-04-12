// NextAuth.js 미사용 — custom JWT 세션으로 대체됨 (jose 기반)
// Auth 흐름: src/features/auth/actions/index.ts (Server Actions)
// 세션 관리: src/lib/session.ts

import { NextResponse } from 'next/server'

export function GET() {
  return NextResponse.json({ message: 'Not used' }, { status: 404 })
}

export function POST() {
  return NextResponse.json({ message: 'Not used' }, { status: 404 })
}
