'use client'

import { useWebSocket, useRealtimeTasks } from '../hooks'

// WS_URL is configurable via env. Falls back to a local WS server URL.
// In production, point NEXT_PUBLIC_WS_URL at your WS server.
const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:3001/ws'

function RealtimeInner() {
  useRealtimeTasks()
  return null
}

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const status = useWebSocket(WS_URL)

  return (
    <>
      {/* Mount task invalidation listener once WS is connected */}
      {status === 'connected' && <RealtimeInner />}
      {children}
    </>
  )
}
