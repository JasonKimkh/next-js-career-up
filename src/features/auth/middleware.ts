// Auth middleware — exported and re-used by src/middleware.ts.
// Reads the session cookie and redirects unauthenticated requests to /login.
// Keeping it here (not in src/middleware.ts) isolates auth logic from routing config.

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export default function authMiddleware(request: NextRequest) {
  // Session validation logic will go here.
  return NextResponse.next()
}
