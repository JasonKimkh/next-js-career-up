// WebSocket upgrade endpoint.
// Next.js App Router does not support WS upgrades natively — a custom server
// (e.g. ws + http-server adapter) is needed for production WS.
//
// This route instead exposes a Server-Sent Events (SSE) stream as a read-only
// fallback per CLAUDE.md: "SSE as fallback for read-only streams."
// The client WS singleton (ws-service.ts) connects to a separate WS server URL.

import { cookies } from 'next/headers'
import { decrypt } from '@/lib/session'
import { NextRequest } from 'next/server'

async function getSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  if (!token) return null
  return decrypt(token)
}

// SSE stream — clients can connect here to receive real-time task events
// without a full WS upgrade.
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    start(controller) {
      // Send initial connected event
      const connected = encoder.encode(
        `event: connected\ndata: ${JSON.stringify({ status: 'connected', userId: session.userId })}\n\n`
      )
      controller.enqueue(connected)

      // Keep-alive comment every 20 seconds to prevent proxy timeouts
      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': keep-alive\n\n'))
        } catch {
          clearInterval(keepAlive)
        }
      }, 20_000)

      // Clean up when client disconnects
      request.signal.addEventListener('abort', () => {
        clearInterval(keepAlive)
        controller.close()
      })
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
