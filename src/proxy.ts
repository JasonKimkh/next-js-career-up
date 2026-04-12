import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { authGuard } from '@/features/auth/proxy'

export async function middleware(request: NextRequest): Promise<NextResponse> {
  return authGuard(request)
}

export const config = {
  matcher: ['/tasks/:path*', '/workspace/:path*'],
}
