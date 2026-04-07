// WebSocket upgrade endpoint — upgrades an HTTP request to a WS connection.
// The actual connection lifecycle is managed by the singleton in
// src/features/realtime/ws-service.ts.

export async function GET() {
  // WebSocket upgrade logic will go here.
  return new Response('WebSocket endpoint', { status: 426 })
}
